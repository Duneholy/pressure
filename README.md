# The Pressure

A lightweight, minimalist deadline tracker for the moments when a launch depends on someone getting back to you.

Open a project and see which approvals are still outstanding, who owes a reply, and how long you have been waiting. The deadline tells you when the work was due. A separate timer tells you how long a particular person has held up the next step.

![A launch approval dashboard showing two overdue replies and their elapsed wait times](docs/deadline-overview.png)

## From a missed reply to a follow-up

1. **Record the handoff.** Give the item a deadline, choose the person you are waiting on, and start a wait. Several people can owe separate approvals on the same item.
2. **Spot the bottleneck.** The *Wall of Shame* lists people whose active waits have crossed your critical threshold. It ranks them by the number of outstanding critical waits, then by their longest delay. Click a name to see exactly what needs chasing.
3. **Close the loop.** Record contact attempts, copy a reminder, and stop the timer when the reply arrives. Wait history keeps the earlier handoffs visible.

![Detail of a critical approval showing the outstanding item and elapsed time](docs/overdue-detail.png)

The Pressure is designed for project and product managers, founders, startup operators, and executives coordinating outsourced contributors or large teams of specialists. It makes repeated slow responses visible and keeps critical decisions from disappearing into chat history.

## Download

Get the package for your platform from [GitHub Releases](https://github.com/Duneholy/pressure/releases/latest).

- **macOS on Apple Silicon** — Open the DMG, drag **The Pressure** into **Applications**, and launch it. Python is bundled.
- **Windows** — Install Python 3.10 or later with Python on PATH. Extract the entire ZIP and run **run_windows.bat**. It installs dependencies on first use and opens the local dashboard in your browser.
- **Linux** — Install Python 3.10 or later with venv and pip support. Extract the tar.gz, run `./run_linux.sh` inside the extracted folder, and open `http://127.0.0.1:8000`. Press Ctrl+C in the terminal to stop.

## Local by default

One device, one profile, no account setup. Records live in SQLite. On macOS they are stored under `~/Library/Application Support/The Pressure/data/`. With the Windows and Linux launchers they are in the extracted application's `data/` directory. Keep that folder when upgrading.

The demo records in the screenshots are fictional. Downloads start with a clean profile on a new device. Optional OpenRouter reminders send the relevant handoff context to the configured model when you request a message. Without an API key the app can generate a reminder locally.

[MIT license](LICENSE) · [Yury Mikhno](https://github.com/Duneholy)
