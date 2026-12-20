//! MoliChess: guscio Tauri. Contiene solo la ricerca di avversari in rete locale (LAN)
//! tramite messaggi UDP broadcast; la partita vera e propria passa su WebRTC nel WebView.

use std::net::{Ipv4Addr, SocketAddrV4, UdpSocket};
use std::sync::{Arc, Mutex};
use std::thread;

use tauri::{AppHandle, Emitter, State};

/// Porte usate per la LAN. Più porte permettono di aprire due copie dell'app sullo stesso PC.
const LAN_PORTS: std::ops::RangeInclusive<u16> = 47231..=47236;
/// Dimensione massima di un messaggio (un'offerta WebRTC sta comodamente sotto).
const MAX_MSG: usize = 16 * 1024;

#[derive(Default)]
struct Lan {
    socket: Mutex<Option<Arc<UdpSocket>>>,
}

#[derive(Clone, serde::Serialize)]
struct LanMsg {
    from: String,
    data: String,
}

/// Apre il socket LAN (una sola volta) e inizia ad ascoltare. Restituisce la porta usata.
#[tauri::command]
fn lan_start(app: AppHandle, lan: State<'_, Lan>) -> Result<u16, String> {
    let mut guard = lan.socket.lock().map_err(|_| "stato LAN non disponibile")?;
    if let Some(s) = guard.as_ref() {
        return s.local_addr().map(|a| a.port()).map_err(|e| e.to_string());
    }
    let mut last_err = String::from("nessuna porta libera");
    for port in LAN_PORTS {
        match UdpSocket::bind(SocketAddrV4::new(Ipv4Addr::UNSPECIFIED, port)) {
            Ok(sock) => {
                sock.set_broadcast(true).map_err(|e| e.to_string())?;
                let sock = Arc::new(sock);
                let rx = Arc::clone(&sock);
                let app2 = app.clone();
                thread::spawn(move || {
                    let mut buf = vec![0u8; MAX_MSG];
                    loop {
                        match rx.recv_from(&mut buf) {
                            Ok((n, from)) => {
                                if let Ok(text) = std::str::from_utf8(&buf[..n]) {
                                    let _ = app2.emit("lan-msg", LanMsg { from: from.to_string(), data: text.to_string() });
                                }
                            }
                            // Su Windows un ICMP "porta irraggiungibile" fa fallire recv: si continua.
                            Err(_) => thread::sleep(std::time::Duration::from_millis(20)),
                        }
                    }
                });
                *guard = Some(sock);
                return Ok(port);
            }
            Err(e) => last_err = e.to_string(),
        }
    }
    Err(last_err)
}

/// Invia un messaggio a tutta la rete locale (e alle altre copie sullo stesso PC).
#[tauri::command]
fn lan_send(data: String, lan: State<'_, Lan>) -> Result<(), String> {
    if data.len() > MAX_MSG {
        return Err("messaggio troppo grande".into());
    }
    let guard = lan.socket.lock().map_err(|_| "stato LAN non disponibile")?;
    let sock = guard.as_ref().ok_or("LAN non avviata")?;
    let own = sock.local_addr().map(|a| a.port()).unwrap_or(0);
    let mut sent = false;
    for port in LAN_PORTS {
        if sock.send_to(data.as_bytes(), SocketAddrV4::new(Ipv4Addr::BROADCAST, port)).is_ok() {
            sent = true;
        }
        if port != own {
            let _ = sock.send_to(data.as_bytes(), SocketAddrV4::new(Ipv4Addr::LOCALHOST, port));
        }
    }
    if sent { Ok(()) } else { Err("invio non riuscito".into()) }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
/// Scarto tra l'ora esatta (server NTP) e l'orologio del PC, in millisecondi.
/// Serve all'online: i relay scartano gli annunci "già scaduti" se l'orologio del PC è indietro.
/// Usa solo la libreria standard: una richiesta SNTP di 48 byte via UDP.
#[tauri::command(async)]
fn clock_offset() -> Result<i64, String> {
    use std::time::{Duration, SystemTime, UNIX_EPOCH};
    let now_ms = || SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_millis() as i64).unwrap_or(0);
    let mut last_err = String::from("nessun server orario raggiungibile");
    for server in ["time.google.com:123", "time.cloudflare.com:123", "pool.ntp.org:123", "time.windows.com:123"] {
        let attempt = || -> Result<i64, String> {
            let sock = UdpSocket::bind("0.0.0.0:0").map_err(|e| e.to_string())?;
            sock.set_read_timeout(Some(Duration::from_millis(1500))).map_err(|e| e.to_string())?;
            let mut req = [0u8; 48];
            req[0] = 0x1B; // LI 0, versione 3, modalità client
            let t0 = now_ms();
            sock.send_to(&req, server).map_err(|e| e.to_string())?;
            let mut buf = [0u8; 48];
            let (n, _) = sock.recv_from(&mut buf).map_err(|e| e.to_string())?;
            let t1 = now_ms();
            if n < 48 {
                return Err("risposta NTP troppo corta".into());
            }
            let secs = u32::from_be_bytes([buf[40], buf[41], buf[42], buf[43]]) as i64;
            let frac = u32::from_be_bytes([buf[44], buf[45], buf[46], buf[47]]) as i64;
            if secs == 0 {
                return Err("risposta NTP vuota".into());
            }
            let server_ms = (secs - 2_208_988_800) * 1000 + (frac * 1000 >> 32);
            Ok(server_ms - (t0 + t1) / 2)
        };
        match attempt() {
            Ok(o) => return Ok(o),
            Err(e) => last_err = format!("{server}: {e}"),
        }
    }
    Err(last_err)
}

/// Versione portable: se accanto all'eseguibile c'è "portable.txt", partite, impostazioni e
/// cache del WebView vanno nella cartella "dati" lì accanto invece che in %LOCALAPPDATA%.
/// WEBVIEW2_USER_DATA_FOLDER ha la precedenza sulla cartella che Tauri passa a WebView2.
fn portable_mode() {
    let Ok(exe) = std::env::current_exe() else { return };
    let Some(dir) = exe.parent() else { return };
    if !dir.join("portable.txt").exists() || std::env::var_os("WEBVIEW2_USER_DATA_FOLDER").is_some() {
        return;
    }
    let data = dir.join("dati");
    if std::fs::create_dir_all(&data).is_ok() {
        std::env::set_var("WEBVIEW2_USER_DATA_FOLDER", &data);
    }
}

pub fn run() {
    portable_mode();
    tauri::Builder::default()
        .manage(Lan::default())
        .invoke_handler(tauri::generate_handler![lan_start, lan_send, clock_offset])
        .run(tauri::generate_context!())
        .expect("errore durante l'avvio di MoliChess");
}
