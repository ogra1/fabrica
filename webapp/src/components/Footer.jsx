import React from 'react';
import {Row} from "@canonical/react-components";
import SystemMonitor from "./SystemMonitor";

function Footer({system}) {
    return (
        <footer>
            <div className="p-container">
                <Row>
                    <div>
                        <SystemMonitor system={system} />
                    </div>
                </Row>
            </div>
        </footer>
    );
}

export default Footer;
