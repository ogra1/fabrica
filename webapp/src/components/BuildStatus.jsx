import React from 'react';
import {Spinner} from "@canonical/react-components";
import {Icon} from "./Icon";

function BuildStatus({status}) {
    if (status === 'complete') {
        return <Icon name="success" className="status-icon" />
    }
    if (status === 'failed') {
        return <Icon name="error" className="status-icon" />
    }
    return <Spinner className="status-icon" />
}

export default BuildStatus;
