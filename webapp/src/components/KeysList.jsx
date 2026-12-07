import React, {useState} from 'react';
import {formatError, T} from "./Utils";
import {Button, MainTable} from "@canonical/react-components";
import {EllipsisCell} from "./TableCell";
import KeysAdd from "./KeysAdd";
import api from "./api";

function KeysList({records, onCreate}) {
    const [showAdd, setShowAdd] = useState(false);
    const [key, setKey] = useState({});
    const [error, setError] = useState('');

    const handleCancelClick = () => {
        setShowAdd(false);
        setKey({});
    }

    const handleAddClick = () => {
        setShowAdd(true);
    }

    const handleOnChange = (field, value) => {
        setKey(k => ({...k, [field]: value}));
    }

    const handleCreate = () => {
        api.keysCreate(key).then(response => {
            onCreate()
            setError('');
            setShowAdd(false);
            setKey({});
        })
            .catch(e => {
                console.log(formatError(e.response.data))
                setError(formatError(e.response.data))
            })
    }

    let data = records.map(r => {
        return {
            columns: [
                {content: <EllipsisCell text={r.name}>{r.name}</EllipsisCell>, role: 'rowheader'},
                {content: <EllipsisCell text={r.created}>{r.created}</EllipsisCell>},
                {content: ''}
            ],
        }
    })

    return (
        <section>
            <div className="section-header">
                <h3>{T('key-list')}</h3>
                <Button appearance="positive" onClick={handleAddClick}>
                    {T('add-key')}
                </Button>
            </div>

            {showAdd ?
                <KeysAdd onClick={handleCreate} onCancel={handleCancelClick}
                         onChange={handleOnChange}
                         record={key} />
                :
                ''
            }

            {error ?
                <p className="p-form-validation__message">{error}</p>
                : ''
            }

            <MainTable headers={[
                {
                    content: T('name'),
                    className: "col-large"
                }, {
                    content: T('created'),
                }, {
                    content: T('actions'),
                }
            ]} rows={data} />
        </section>
    );
}

export default KeysList;
