import React, {useState} from 'react';
import api from "./api";
import {formatError, T} from "./Utils";
import RepoAdd from "./RepoAdd";
import {MainTable, Row, Button} from "@canonical/react-components";
import RepoActions from "./RepoActions";
import RepoDelete from "./RepoDelete";
import {EllipsisCell} from "./TableCell";

function RepoList({records, keys, onBuild, onCreate, onDelete}) {
    const [showAdd, setShowAdd] = useState(false);
    const [showDelete, setShowDelete] = useState(false);
    const [repo, setRepo] = useState('');
    const [branch, setBranch] = useState('main');
    const [keyId, setKeyId] = useState('');
    const [del, setDel] = useState({deleteBuilds: false});
    const [error, setError] = useState('');

    const keyName = (id) => {
        if (!id) {
            return '';
        }
        const found = keys.filter(k => k.id === id);
        return found.length > 0 ? found[0].name : '';
    };

    const handleCancel = () => {
        setShowAdd(false);
        setShowDelete(false);
        setDel({deleteBuilds: false});
    };

    const handleDeleteBuildsClick = () => {
        setDel(d => ({...d, deleteBuilds: !d.deleteBuilds}));
    };

    const handleDeleteClick = (id) => {
        const found = records.filter(r => r.id === id);

        setDel({deleteBuilds: false, id: id, repo: found.length > 0 ? found[0].repo : ''});
        setShowDelete(true);
    };

    const handleDeleteDo = () => {
        onDelete(del.id, del.deleteBuilds);
        setShowDelete(false);
        setDel({deleteBuilds: false});
    };

    const handleRepoCreate = () => {
        api.repoCreate(repo, branch, keyId).then(response => {
            onCreate()
            setRepo('');
            setBranch('main');
            setKeyId('');
            setError('');
            setShowAdd(false);
        })
            .catch(e => {
                console.log(formatError(e.response.data))
                setError(formatError(e.response.data));
            })
    };

    const data = records.map(r => {
        return {
            columns: [
                {content: <EllipsisCell text={r.name}>{r.name}</EllipsisCell>, role: 'rowheader'},
                {content: <EllipsisCell text={r.repo}>{r.repo}</EllipsisCell>},
                {content: <EllipsisCell text={r.branch}>{r.branch}</EllipsisCell>},
                {content: <EllipsisCell text={keyName(r.keyId)}>{keyName(r.keyId)}</EllipsisCell>},
                {content: <EllipsisCell text={r.hash}>{r.hash}</EllipsisCell>},
                {content: <EllipsisCell text={r.created}>{r.created}</EllipsisCell>},
                {content: <EllipsisCell text={r.modified}>{r.modified}</EllipsisCell>},
                {content: <RepoActions id={r.id} onBuild={onBuild} onDelete={handleDeleteClick} />},
            ],
        }
    })

    return (
        <section>
            <Row>
                <div className="section-header">
                    <h3>{T('repo-list')}</h3>
                    <Button appearance="positive" onClick={() => setShowAdd(true)}>
                        {T('add-repo')}
                    </Button>
                </div>
                {showAdd ?
                    <RepoAdd onClick={handleRepoCreate} onCancel={handleCancel}
                             repo={repo} branch={branch} keyId={keyId} keys={keys}
                             onChange={setRepo} onChangeBranch={setBranch} onChangeKeyId={setKeyId} />
                    :
                    ''
                }
                {showDelete ?
                    <RepoDelete onCancel={handleCancel} onConfirm={handleDeleteDo} onDeleteBuilds={handleDeleteBuildsClick} deleteBuilds={del.deleteBuilds} message={del.repo} />
                    : ''
                }
                {error ?
                    <Row>
                        <div>
                            <p className="p-form-validation__message">{error}</p>
                        </div>
                    </Row>
                    : ''
                }
                <MainTable headers={[
                    {
                        content: T('name')
                    }, {
                        content: T('repo'),
                        className: "col-medium"
                    }, {
                        content: T('branch'),
                    }, {
                        content: T('key'),
                    }, {
                        content: T('last-commit'),
                    }, {
                        content: T('created'),
                    }, {
                        content: T('modified'),
                    }, {
                        content: T('actions'),
                    }
                ]} rows={data} />
            </Row>
        </section>
    );
}

export default RepoList;
