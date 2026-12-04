import React, {useState, useEffect, useRef} from 'react';
import api from "./api";
import {formatError, T} from "./Utils";
import {Row, Notification, Button} from '@canonical/react-components';
import DetailsCard from "./DetailsCard";

// Calls `fn` immediately and then every `delay` ms until unmount.
function usePoll(fn, delay) {
    const saved = useRef(fn);
    saved.current = fn;

    useEffect(() => {
        const timer = setInterval(() => saved.current(), delay);
        return () => clearInterval(timer);
    }, [delay]);
}

function BuildLog({buildId}) {
    const [build, setBuild] = useState({});
    const [error, setError] = useState('');
    const [scrollLog, setScrollLog] = useState(false);
    const logRef = useRef(null);

    const getData = () => {
        api.buildGet(buildId).then(response => {
            setBuild(response.data.record);
            setError('');
            if (response.data.record.logs) {
                requestAnimationFrame(scrollToBottom);
            }
        })
            .catch(e => {
                setError(formatError(e.response.data));
            });
    };

    useEffect(getData, []);
    usePoll(getData, 1000);

    const scrollToBottom = () => {
        if (logRef.current) {
            logRef.current.scrollTop = logRef.current.scrollHeight;
        }
    };

    const handleScrollClick = () => {
        setScrollLog(s => {
            if (s) {
                // turning auto-scroll off: jump to the top
                requestAnimationFrame(() => {
                    if (logRef.current) {
                        logRef.current.scrollTop = 0;
                    }
                });
            }
            return !s;
        });
    };

    const renderLog = () => {
        if (!build.logs) {
            return (
                <div className="log">
                    <p>{T('getting-ready')}</p>
                </div>
            );
        }

        return (
            <div className="log" ref={logRef}>
                {build.logs.map((l, i) => {
                    if (l.message.startsWith('milestone:')) {
                        return <p key={i} className="milestone">{l.message.replace('milestone:', '')}</p>;
                    }
                    return <p key={i}>{l.message}</p>;
                })}
            </div>
        );
    }

    return (
        <Row>
            <h3>{T('build-log')}</h3>
            {error ?
                <Notification severity="negative" title="Error:">
                    {error}
                </Notification>
                :
                ''
            }

            <DetailsCard fields={[
                {label: T('name'), value: build.name},
                {label: T('repo'), value: build.repo},
                {label: T('created'), value: build.created},
                {label: T('status'), value: T(build.status)},
            ]} />

            {scrollLog ?
                <Button appearance="neutral" className="scroll-button" onClick={handleScrollClick}>{T('scroll-off')}</Button>
                :
                <Button appearance="brand" className="scroll-button" onClick={handleScrollClick}>{T('scroll-on')}</Button>
            }

            {renderLog()}
        </Row>
    );
}

export default BuildLog;
