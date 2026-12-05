import React, {useState, useEffect, useRef} from 'react';
import api from "./api";
import {formatError, T} from "./Utils";
import {Row, Notification, Button} from '@canonical/react-components';
import DetailsCard from "./DetailsCard";

// Calls `fn` every `delay` ms until unmount (the first fetch happens in the
// mount effect below).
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
    // Auto-follow the tail of the log. Off by default (as before the
    // modernisation): while a build is running the user is usually reading
    // from the start, so we only scroll when they turn it on.
    const [scrollLog, setScrollLog] = useState(false);
    const scrollLogRef = useRef(scrollLog);
    scrollLogRef.current = scrollLog;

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
        // only follow the tail while auto-scroll is active
        if (scrollLogRef.current) {
            window.scrollTo(0, document.body.scrollHeight);
        }
    };

    const handleScrollClick = () => {
        setScrollLog(s => {
            if (s) {
                // turning auto-scroll off: jump back to the top so the user
                // can read from the start
                requestAnimationFrame(() => {
                    window.scrollTo(0, 0);
                });
            }
            return !s;
        });
    };

    // The auto-scroll toggle. It is rendered twice while auto-scroll is on:
    // once at the top (always reachable) and once at the bottom of the log
    // (which is where the viewport sits, so it is the one that is actually
    // in view). Both drive the same state.
    const scrollToggle = (className) => (
        scrollLog ?
            <Button appearance="neutral" className={className} onClick={handleScrollClick}>{T('scroll-off')}</Button>
            :
            <Button appearance="brand" className={className} onClick={handleScrollClick}>{T('scroll-on')}</Button>
    );

    const renderLog = () => {
        if (!build.logs) {
            return (
                <div className="log">
                    <p>{T('getting-ready')}</p>
                </div>
            );
        }

        return (
            <div className="log">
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

            {scrollToggle('scroll-button')}

            {renderLog()}

            {scrollLog ?
                <Row>
                    <div className="u-align--right">
                        {scrollToggle('scroll-button scroll-button--bottom')}
                    </div>
                </Row>
                :
                ''
            }
        </Row>
    );
}

export default BuildLog;
