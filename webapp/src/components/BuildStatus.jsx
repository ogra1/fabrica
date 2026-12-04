import React from 'react';
import {Spinner} from "@canonical/react-components";
import {Icon} from "./Icon";

function BuildStatus({status}) {
    if (status === 'complete') {
        return <Icon name="success" />
    }
    if (status === 'failed') {
        return <Icon name="error" />
    }
    return <Spinner />;
}

export default BuildStatus;
