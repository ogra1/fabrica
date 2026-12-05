import React, {useState, useEffect, useRef} from 'react';
import RepoList from "./RepoList";
import BuildList from "./BuildList";
import api from "./api";
import {T, formatError} from "./Utils";
import {Row, Notification} from '@canonical/react-components';
import ImageList from "./ImageList";
import ConnectionList from "./ConnectionList";

// Calls `fn` every `delay` ms while `active` is true.
function usePoll(fn, delay, active = true) {
    const saved = useRef(fn);
    saved.current = fn;

    useEffect(() => {
        if (!active) {
            return;
        }
        const timer = setInterval(() => saved.current(), delay);
        return () => clearInterval(timer);
    }, [delay, active]);
}

function Home() {
    const [error, setError] = useState('');
    const [ready, setReady] = useState(true);
    const [connectReady, setConnectReady] = useState(true);
    const [images, setImages] = useState([]);
    const [connections, setConnections] = useState([]);
    const [repos, setRepos] = useState([]);
    const [builds, setBuilds] = useState([]);
    const [keys, setKeys] = useState([]);

    const getDataRepos = () => {
        api.repoList().then(response => {
            setRepos(response.data.records)
        })
            .catch(e => {
                console.log(formatError(e.response.data))
                setError(formatError(e.response.data))
            })
    }

    const getDataBuilds = () => {
        api.buildList().then(response => {
            setBuilds(response.data.records)
        })
            .catch(e => {
                console.log(formatError(e.response.data))
                setError(formatError(e.response.data))
            })
    }

    const getDataKeys = () => {
        api.keysList().then(response => {
            setKeys(response.data.records)
        })
            .catch(e => {
                console.log(formatError(e.response.data))
                setError(formatError(e.response.data))
            })
    }

    const getDataImages = () => {
        api.imageList().then(response => {
            const records = response.data.records
            setImages(records)
            setReady(records.every(r => r.available))
        })
            .catch(e => {
                console.log(formatError(e.response.data))
                setError(formatError(e.response.data))
            })
    }

    const getDataConnections = () => {
        api.connectionList().then(response => {
            const records = response.data.records
            setConnections(records)
            setConnectReady(records.every(r => r.available))
        })
            .catch(e => {
                console.log(formatError(e.response.data))
                setError(formatError(e.response.data))
            })
    }

    useEffect(() => {
        getDataRepos()
        getDataBuilds()
        getDataKeys()
        // Fetch the image/connection state once on mount so the "waiting
        // for LXD images" banner shows up while init is pulling them in.
        getDataImages()
        getDataConnections()
    }, []);

    // Poll builds every 30s
    usePoll(getDataBuilds, 30000);
    // Poll images/connections every 2s while they are not ready yet
    usePoll(getDataImages, 2000, !ready);
    usePoll(getDataConnections, 2000, !connectReady);

    const handleRepoDelete = (repoId, deleteBuilds) => {
        api.repoDelete(repoId, deleteBuilds).then(response => {
            getDataRepos()
            getDataBuilds()
        })
            .catch(e => {
                console.log(formatError(e.response.data))
                setError(formatError(e.response.data))
            })
    }

    const handleRepoCreate = () => {
        getDataRepos()
    }

    const handleBuildClick = (repoId) => {
        api.build(repoId).then(response => {
            getDataBuilds()
        })
            .catch(e => {
                console.log(formatError(e.response.data))
                setError(formatError(e.response.data))
            })
    }

    const handleBuildDelete = (buildId) => {
        api.buildDelete(buildId).then(response => {
            getDataBuilds()
        })
            .catch(e => {
                console.log(formatError(e.response.data))
                setError(formatError(e.response.data))
            })
    }

    return (
        <div>
            {
                error ?
                    <Row>
                        <Notification severity="negative" title={T('error') + ':'}>
                            {error}
                        </Notification>
                    </Row>
                    : ''
            }
            {
                connectReady ?
                    '' :
                    <ConnectionList connections={connections} />
            }
            {
                ready ?
                    '' :
                    <ImageList images={images} />
            }
            <RepoList records={repos} keys={keys} onBuild={handleBuildClick} onCreate={handleRepoCreate} onDelete={handleRepoDelete} />
            <BuildList records={builds} onDelete={handleBuildDelete}/>
        </div>
    );
}

export default Home;
