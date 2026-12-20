// MoliChess portable in un solo file.
// Contiene l'app e WebView2Loader.dll: al primo avvio li mette in "MoliChess-dati\app" accanto a questo
// file, poi avvia l'app con i dati (partite, impostazioni) in "MoliChess-dati". Nulla finisce nel
// profilo di Windows: sposti questo .exe insieme alla cartella MoliChess-dati e ritrovi tutto.
#![windows_subsystem = "windows"]

use std::{fs, io, path::Path, process::Command};

static APP: &[u8] = include_bytes!(concat!(env!("OUT_DIR"), "/molichess.exe"));
static LOADER: &[u8] = include_bytes!(concat!(env!("OUT_DIR"), "/WebView2Loader.dll"));
const VERSION: &str = env!("CARGO_PKG_VERSION");

#[link(name = "user32")]
extern "system" {
    fn MessageBoxW(hwnd: *mut u8, text: *const u16, caption: *const u16, kind: u32) -> i32;
}

fn error_box(msg: &str) {
    let w = |s: &str| s.encode_utf16().chain(Some(0)).collect::<Vec<u16>>();
    unsafe { MessageBoxW(std::ptr::null_mut(), w(msg).as_ptr(), w("MoliChess").as_ptr(), 0x10) };
}

/// Scrive il file solo se manca o è diverso, così i riavvii sono istantanei.
fn put(path: &Path, bytes: &[u8]) -> io::Result<()> {
    if fs::metadata(path).map(|m| m.len() == bytes.len() as u64).unwrap_or(false)
        && fs::read(path).map(|b| b == bytes).unwrap_or(false)
    {
        return Ok(());
    }
    let tmp = path.with_extension("tmp");
    fs::write(&tmp, bytes)?;
    let _ = fs::remove_file(path);
    fs::rename(&tmp, path)
}

fn run() -> Result<(), String> {
    let me = std::env::current_exe().map_err(|e| e.to_string())?;
    let dir = me.parent().ok_or("cartella non trovata")?;
    let data = dir.join("MoliChess-dati");
    let app_dir = data.join("app");
    fs::create_dir_all(&app_dir).map_err(|e| format!("Non posso creare {}: {e}", app_dir.display()))?;
    let exe = app_dir.join("MoliChess.exe");
    put(&exe, APP).map_err(|e| {
        format!("Non posso aggiornare {}: {e}\n\nForse MoliChess è già aperto: chiudilo e riprova.", exe.display())
    })?;
    put(&app_dir.join("WebView2Loader.dll"), LOADER).map_err(|e| e.to_string())?;
    let _ = fs::write(app_dir.join("versione.txt"), VERSION);
    let webview = data.join("webview");
    let _ = fs::create_dir_all(&webview);
    Command::new(&exe)
        .args(std::env::args_os().skip(1))
        .env("WEBVIEW2_USER_DATA_FOLDER", &webview)
        .current_dir(dir)
        .spawn()
        .map_err(|e| format!("Non riesco ad avviare MoliChess: {e}"))?;
    Ok(())
}

fn main() {
    if let Err(e) = run() {
        error_box(&e);
    }
}
