import {useEffect, useState, useRef} from 'react';
import Header from "./components/Header";
import Home from "./components/Home";
import {formatError, parseRoute} from "./components/Utils";
import BuildLog from "./components/BuildLog";
import Footer from "./components/Footer";
import api from "./components/api";
import Settings from "./components/Settings";
import {Row, Notification} from '@canonical/react-components';

// Calls `fn` every `delay` ms until the component unmounts (or `delay`
// changes). The latest version of `fn` is always used.
function usePoll(fn, delay) {
    const saved = useRef(fn);
    saved.current = fn;

    useEffect(() => {
        const timer = setInterval(() => saved.current(), delay);
        return () => clearInterval(timer);
    }, [delay]);
}

function App() {
    const [system, setSystem] = useState({cpu: 0, memory: 0, disk: 0});
    const [environment, setEnvironment] = useState({version: '0.1.0', arch: 'arm64'});
    const [error, setError] = useState('');

    useEffect(() => {
        api.systemEnvironment().then(response => {
            setEnvironment(response.data.record);
        })
            .catch(e => {
                console.log(formatError(e.response.data));
                setError(formatError(e.response.data));
            });
    }, []);

    const getSystemMonitor = () => {
        api.systemMonitor().then(response => {
            setSystem(response.data.record);
        })
            .catch(e => {
                console.log(formatError(e.response.data));
                setError(formatError(e.response.data));
            });
    };

    useEffect(() => {
        getSystemMonitor();
    }, []);
    usePoll(getSystemMonitor, 2000);

    const r = parseRoute();

    return (
        <div>
            <Header environment={environment}/>

            {r.section === '' ? <Home/> : ''}
            {r.section === 'builds' ? <BuildLog buildId={r.sectionId}/> : ''}
            {r.section === 'settings' ? <Settings/> : ''}

            {error ?
                <Row>
                    <Notification severity="negative" title="Error:">
                        {error}
                    </Notification>
                </Row>
                : ''
            }

            <Footer system={system} />
        </div>
    );
}

export default App;
