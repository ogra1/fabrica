import React from 'react';
import {T} from "./Utils";
import {Icon} from "./Icon";

function SystemMonitor({system}) {
    return (
        <div className="monitor">
            <div className="monitor__item">
                <Icon name="applications" className="monitor__icon" />
                <span className="monitor__label" title="CPU usage">{T('cpu')}</span>
                <span className="monitor__value">{system.cpu.toFixed(2)}%</span>
            </div>
            <div className="monitor__item">
                <Icon name="units" className="monitor__icon" />
                <span className="monitor__label" title="Memory usage">{T('memory')}</span>
                <span className="monitor__value">{system.memory.toFixed(2)}%</span>
            </div>
            <div className="monitor__item">
                <Icon name="storage-pool" className="monitor__icon" />
                <span className="monitor__label" title="Disk usage">{T('disk')}</span>
                <span className="monitor__value">{system.disk.toFixed(2)}%</span>
            </div>
        </div>
    );
}

export default SystemMonitor;
