// Icona e dati di versione dell'eseguibile, compilati con windres (MinGW): nessuna dipendenza in più.
use std::{env, path::PathBuf, process::Command};

fn main() {
    let out = PathBuf::from(env::var("OUT_DIR").unwrap());
    let res = out.join("res.o");
    let ok = Command::new("windres")
        .args(["app.rc", "-O", "coff", "-o"])
        .arg(&res)
        .status()
        .map(|s| s.success())
        .unwrap_or(false);
    if ok {
        println!("cargo:rustc-link-arg-bins={}", res.display());
    } else {
        println!("cargo:warning=windres non trovato: l'eseguibile non avrà l'icona");
    }
    // l'app vera viene incorporata: da MOLICHESS_BIN_DIR, altrimenti dalla cartella di compilazione di sempre
    let bin = env::var("MOLICHESS_BIN_DIR").map(PathBuf::from).unwrap_or_else(|_| PathBuf::from("../src-tauri/target/release"));
    for f in ["molichess.exe", "WebView2Loader.dll"] {
        std::fs::copy(bin.join(f), out.join(f)).unwrap_or_else(|e| panic!("manca {}: {e}", bin.join(f).display()));
        println!("cargo:rerun-if-changed={}", bin.join(f).display());
    }
    println!("cargo:rerun-if-env-changed=MOLICHESS_BIN_DIR");
    println!("cargo:rerun-if-changed=app.rc");
    println!("cargo:rerun-if-changed=../src-tauri/icons/icon.ico");
}
