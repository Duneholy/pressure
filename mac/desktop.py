"""macOS entry point for The Pressure."""
import os
import socket
import time
from pathlib import Path
from threading import Thread

import certifi
import uvicorn
import webview
from Foundation import NSBundle
from AppKit import NSAlert


def main():
    support = Path.home() / "Library/Application Support/The Pressure"
    support.mkdir(parents=True, exist_ok=True)
    os.environ["DATA_DIR"] = str(support / "data")
    os.environ.setdefault("SSL_CERT_FILE", certifi.where())

    from backend.main import app

    # WebKit keys localStorage by origin. Keep the assigned port across launches.
    port_file = support / "port"
    port = int(port_file.read_text()) if port_file.exists() else 0
    with socket.socket() as listener:
        listener.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        listener.bind(("127.0.0.1", port))
        listener.listen()
        port = listener.getsockname()[1]
        if not port_file.exists():
            temporary = port_file.with_suffix(".tmp")
            temporary.write_text(str(port))
            temporary.replace(port_file)
        server = uvicorn.Server(uvicorn.Config(
            app, loop="asyncio", http="h11", ws="none", log_config=None, access_log=False,
        ))
        worker = Thread(target=server.run, kwargs={"sockets": [listener]}, daemon=True)
        worker.start()
        try:
            deadline = time.monotonic() + 20
            while not server.started:
                if not worker.is_alive() or time.monotonic() > deadline:
                    raise RuntimeError("Could not start the local server.")
                time.sleep(0.05)
            webview.create_window("The Pressure", f"http://127.0.0.1:{port}/",
                                  width=1180, height=840, min_size=(900, 640))
            icon = NSBundle.mainBundle().pathForResource_ofType_("Pressure", "icns")
            webview.start(gui="cocoa", private_mode=False, icon=icon)
        finally:
            server.should_exit = True
            worker.join(timeout=5)


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        alert = NSAlert.alloc().init()
        alert.setMessageText_("Could not open The Pressure")
        alert.setInformativeText_(str(exc))
        alert.runModal()
        raise
