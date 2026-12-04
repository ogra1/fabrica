import React from 'react';
import {Button, Modal} from "@canonical/react-components";
import {T} from "./Utils";

function RepoDelete(props) {
    return (
        <Modal close={props.onCancel} title={T('confirm-delete')}>
            <p>
                {T('confirm-delete-repo-message') + props.message}
            </p>
            <div>
                <label className="u-no-margin--bottom">
                    <input
                        type="checkbox"
                        checked={props.deleteBuilds}
                        onChange={props.onDeleteBuilds}
                    />&nbsp;{T('delete-builds')}
                </label>
            </div>
            <hr />
            <div className="modal-footer">
                <Button onClick={props.onCancel} appearance="neutral">
                    {T('cancel')}
                </Button>
                <Button onClick={props.onConfirm} appearance="negative">
                    {T('delete')}
                </Button>
            </div>
        </Modal>
    );
}

export default RepoDelete;
