import React from 'react';
import {T} from "./Utils";
import {Button} from "@canonical/react-components";
import {Icon} from "./Icon";

function RepoActions(props) {
    return (
        <div className="row-actions">
            <Button onClick={() => props.onBuild(props.id)}>{T('build')}</Button>
            <button
                className="p-button--base action"
                title={T("delete")}
                aria-label={T("delete")}
                onClick={() => props.onDelete(props.id)}
            >
                <Icon name="delete" className="action-icon"/>
            </button>
        </div>
    );
}

export default RepoActions;
