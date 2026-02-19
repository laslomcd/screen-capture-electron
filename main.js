const { app, BrowserWindow, ipcMain, screen, desktopCapturer, shell, Tray, nativeImage } = require("electron");
const path = require("node:path");
const fs = require("node:fs");

// Is app ready and initialized? Show the app window
app.whenReady().then(() => {
	if (app.dock) {
		app.dock.setIcon(path.join(__dirname, "assets/camera.png"));
	}

	app.on("activate", () => {
		if (window.isVisible()) {
			window.minimize();
		} else {
			window.show();
		}
	});
	const window = new BrowserWindow({
		webPreferences: {
			contextIsolation: false,
			nodeIntegration: true,
		},
		frame: false,
		transparent: true,
		icon: path.join(__dirname, "assets/camera.png"),
	});

	window.loadFile("index.html");

	ipcMain.on("capture-screen", async () => {
		// window.webContents.openDevTools();
		// console.log("Handling capture screen");
		const screenSize = screen.getPrimaryDisplay().workAreaSize;
		const screens = await desktopCapturer.getSources({
			types: ["screen"],
			thumbnailSize: {
				width: screenSize.width,
				height: screenSize.height,
			},
		});

		const img = screens[0].thumbnail.toPNG();
		const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
		const filename = `screenshot-${timestamp}.png`;
		const filePath = path.join(__dirname, filename);

		fs.writeFile(filePath, img, (err) => {
			shell.openExternal(`file://${filePath}`);
		});
	});
});
