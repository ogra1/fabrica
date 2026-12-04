import React, {useState, useEffect} from 'react';
import {formatError, T} from "./Utils";
import {Row} from '@canonical/react-components';
import api from "./api";
import KeysList from "./KeysList";

function Settings() {
    const [keys, setKeys] = useState([]);
    const [error, setError] = useState('');

    const getDataKeys = () => {
        api.keysList().then(response => {
            setKeys(response.data.records)
        })
            .catch(e => {
                console.log(formatError(e.response.data))
                setError(formatError(e.response.data))
            })
    }

    useEffect(getDataKeys, []);

    const handleCreate = () => {
        getDataKeys()
    }

    return (
        <Row>
            <h2>{T('settings')}</h2>
            <KeysList records={keys} onCreate={handleCreate} />
        </Row>
    );
}

export default Settings;
