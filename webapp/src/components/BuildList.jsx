import React, {useState} from 'react';
import {T} from "./Utils";
import {MainTable, Row, Modal, Button} from "@canonical/react-components";
import BuildStatus from "./BuildStatus";
import BuildActions from "./BuildActions";
import {EllipsisCell} from "./TableCell";

// Human readable duration from seconds
function formatDuration(seconds) {
    if (!seconds) {
        return '';
    }
    if (seconds < 120) {
        return seconds + ' seconds';
    }
    return Math.round(seconds / 60) + ' minutes';
}

function BuildList({records, onDelete}) {
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [build, setBuild] = useState({});

    const handleCancelDelete = () => {
        setConfirmDelete(false);
        setBuild({});
    }

    const handleConfirmDelete = (id) => {
        const found = records.filter(rec => rec.id === id)
        if (found.length > 0) {
            setConfirmDelete(true);
            setBuild(found[0]);
        }
    }

    const handleDoDelete = () => {
        onDelete(build.id)
        setConfirmDelete(false);
        setBuild({});
    }

    const renderConfirmDelete = () => (
        <Modal close={handleCancelDelete} title={T('confirm-delete')}>
            <p>
                {T('confirm-delete-message') + build.name + ' (' + build.created + ')'}
            </p>
            <hr />
            <div className="modal-footer">
                <Button onClick={handleCancelDelete} appearance="neutral">
                    {T('cancel')}
                </Button>
                <Button onClick={handleDoDelete} appearance="negative">
                    {T('delete')}
                </Button>
            </div>
        </Modal>
    )

    let data = records.map(r => {
        const dur = formatDuration(r.duration)

        return {
            columns: [
                {content: <EllipsisCell text={r.name}>{r.name}</EllipsisCell>, role: 'rowheader'},
                {content: <EllipsisCell text={r.repo}>{r.repo}</EllipsisCell>},
                {content: <EllipsisCell text={r.branch}>{r.branch}</EllipsisCell>},
                {content: <EllipsisCell text={r.created}>{r.created}</EllipsisCell>},
                {content: <BuildStatus status={r.status} />, className: "u-align--center"},
                {content: dur, className: "u-align--right"},
                {content: <BuildActions id={r.id} download={r.download} onConfirmDelete={handleConfirmDelete}/>}
            ],
        }
    })

    return (
        <section>
            {confirmDelete ? renderConfirmDelete() : ''}

            <Row>
                <h3>{T('build-requests')}</h3>
                <MainTable headers={[
                    {
                        content: T('name')
                    }, {
                        content: T('repo'), className: "col-large"
                    }, {
                        content: T('branch'),
                    }, {
                        content: T('created'),
                    }, {
                        content: T('status'), className: "u-align--center col-small"
                    }, {
                        content: T('duration'), className: "u-align--right",
                    }, {
                        content: T('actions'), className: "u-align--right"
                    }
                ]} rows={data} />
            </Row>
        </section>
    );
}

export default BuildList;
