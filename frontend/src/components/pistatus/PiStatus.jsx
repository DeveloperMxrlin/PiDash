import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query'

import TwoDataPieChart from "./charts/TwoDataPieChart";
import PieChartWithNeedle from "./charts/PieChartWithNeedle";
import Thermometer from '../icon/Thermometer';

import { getHardware, getPower, getSystem } from '../../api/sysinfo';

import './PiStatus.css';

/* Inhalt:
    - speicher                  y
    - cpu temp & auslastung     y
    - ram auslastung            y
    - uptime
    - hostname / ip
    - spannung und throttling
    - loadaverage
*/

function parseSizeToGB(sizeStr) {
    const units = { G: 1, M: 1 / 1024, K: 1 / (1024 * 1024) };
    const unit = sizeStr.slice(-1);
    const number = parseFloat(sizeStr.slice(0, -1));
    return units[unit] ? number * units[unit] : parseFloat(sizeStr);
}

function formatUptime(seconds) {
    const days = Math.floor(seconds / 86400);
    seconds %= 86400;

    const hours = Math.floor(seconds / 3600);
    seconds %= 3600;

    const minutes = Math.floor(seconds / 60);
    seconds = Math.floor(seconds % 60);

    let result = "";
    if (days > 0) result += days + "D ";
    if (hours > 0 || days > 0) result += hours + "H ";
    if (minutes > 0 || hours > 0 || days > 0) result += minutes + "m ";
    result += seconds + "s ";

    return result;
}

function decodeThrottled(hexString) {
    const hex = hexString.replace("throttled=0x", "");
    const bits = parseInt(hex, 16);

    const flags = [
        { bit: 0, message: "Unterspannung erkannt", critical: true },
        { bit: 1, message: "CPU war gedrosselt", critical: true },
        { bit: 2, message: "CPU-Frequenz reduziert", critical: true },
        { bit: 16, message: "Unterspannung (vergangen)", critical: false },
        { bit: 17, message: "CPU war gedrosselt (vergangen)", critical: false },
        { bit: 18, message: "CPU-Frequenz wurde reduziert (vergangen)", critical: false },
    ];

    const results = flags
        .filter(flag => (bits & (1 << flag.bit)) !== 0)
        .map(flag => ({
            message: flag.message,
            critical: flag.critical,
        }));

    return results.length > 0
        ? results
        : [{ message: "Keine Probleme erkannt", critical: false }];
}


export default function PiStatus({ onLoaded }) {

    const hardware = useQuery({
        queryKey: ["hardware"],
        queryFn: getHardware
    })

    const system = useQuery({
        queryKey: ["system"],
        queryFn: getSystem
    });

    const power = useQuery({
        queryKey: ["power"],
        queryFn: getPower
    });

    useEffect(() => {
        if (!hardware.isLoading && !system.isLoading && !power.isLoading) {
            onLoaded?.();
        }
    }, [hardware.isLoading, system.isLoading, power.isLoading]);

    const [selectedDevice, setSelectedDevice] = useState(null);

    if (hardware.isLoading || system.isLoading || power.isLoading ) return <div>Loading...</div>;
    if (hardware.error) return <div>Error while loading</div>;

    const storageDevices = hardware.data.storage || [];

    const device = selectedDevice
        ? storageDevices.find(d => d.device === selectedDevice)
        : storageDevices[0];

    if (!device) return <div>No storage devices found</div>;

    const storageUsedGB = parseSizeToGB(device.used);
    const storageFreeGB = parseSizeToGB(device.avail);

    const ramUsed = hardware.data.ram.usedMemMB;
    const ramFree = hardware.data.ram.freeMemMB;
    const ramFreeGB = parseSizeToGB(ramFree + "M");

    return (
        <div className="card-wrapper">
            <div className="card storage">
                <h3>Storage</h3>

                {/* Select-Auswahl */}
                <select
                    value={device.device}
                    onChange={e => setSelectedDevice(e.target.value)}
                >
                    {storageDevices.map(dev => (
                        <option key={dev.device} value={dev.device}>
                            {dev.device} ({dev.mountPoint})
                        </option>
                    ))}
                </select>

                {/* PieChart mit dynamischen Daten */}
                <TwoDataPieChart
                    data={{
                        used: storageUsedGB,
                        free: storageFreeGB,
                        text: `${storageFreeGB.toFixed(1)}GB frei`,
                        size: 200
                    }}
                />
            </div>
            <div className="card ram">
                <h3>RAM</h3>
                <TwoDataPieChart
                    data={{
                        used: ramUsed,
                        free: ramFree,
                        text: `${ramFreeGB.toFixed(1)}GB frei`,
                        size: 250
                    }}
                />
            </div>
            <div className="card cpu">
                <h3>CPU</h3>
                <PieChartWithNeedle data={{
                    current: hardware.data?.cpu.usage.total,
                    min: "0%",
                    max: "100%",
                    size: 300
                }} />
                <div className="temperature">
                    <Thermometer />{hardware.data?.cpu.temperature}
                </div>
            </div>
            <div className="card system">
                <h3>System</h3>
                <p>Uptime: {formatUptime(system.data?.os.uptimeSeconds)}</p>
                <p>Hostname: {system.data?.os.hostname}</p>
            </div>
            <div className="card power">
                <h3>Power</h3>
                <p>Volt: {power.data?.voltage}</p>
                <>
                    <p>
                        <strong>Throttling:</strong>
                    </p>
                    {power.data?.throttled ? (
                        <ul style={{ margin: "4px 0", paddingLeft: "20px" }}>
                            {decodeThrottled(power.data.throttled).map((item, index) => (
                                <li key={index} style={{ color: item.critical ? "red" : "green" }}>
                                    {item.message}
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p style={{ color: "gray" }}>Keine Daten</p>
                    )}
                </>

            </div>
        </div>
    );
}