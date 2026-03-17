import { SerialPort, ReadlineParser } from "serialport";
import dotenv from "dotenv"; dotenv.config();
export const readWeightFromScale = (): Promise<number | null> => {
    return new Promise((resolve) => {
        let resolved = false;
        const port = new SerialPort({ path: process.env.SERIAL_PORT_PATH || "/dev/ttyUSB0", baudRate: Number(process.env.SERIAL_BAUD_RATE) || 9600, autoOpen: false });
        const parser = port.pipe(new ReadlineParser({ delimiter: "\r\n" }));
        const timeout = setTimeout(() => { if (!resolved) { resolved = true; port.close(); resolve(null); } }, 2000);
        port.open((err) => { if (err) { clearTimeout(timeout); resolve(null); } });
        parser.on("data", (line: string) => { if (!resolved) { const match = line.match(/[\d.]+/); if (match) { resolved = true; clearTimeout(timeout); port.close(); resolve(Math.round(parseFloat(match[0]) * 1000)); } } });
    });
};
export const listAvailablePorts = () => SerialPort.list();
