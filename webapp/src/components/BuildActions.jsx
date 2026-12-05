import React from 'react';
import {T} from "./Utils";
import {Icon} from "./Icon";

function BuildActions(props) {
    return (
        <div className="row-actions">
            <a href={'/builds/' + props.id} title={T("view")} className="action" aria-label={T("view")}>
                <Icon name="show" className="action-icon"/>
            </a>
            {props.download ?
                <a href={'/v1/builds/' + props.id + '/download'} title={T("download")} className="action" aria-label={T("download")}>
                    <Icon name="begin-downloading" className="action-icon"/>
                </a>
                :
                ''
            }
            <button
                className="p-button--base action"
                title={T("delete")}
                aria-label={T("delete")}
                onClick={() => props.onConfirmDelete(props.id)}
            >
                <Icon name="delete" className="action-icon"/>
            </button>
        </div>
    );
}

export default BuildActions;
