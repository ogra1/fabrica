import React from 'react';
import {T} from "./Utils";
import {Row, Notification} from "@canonical/react-components";
import {Icon} from "./Icon";

function ConnectionList(props) {
    return (
        <section className="col-12">
            <Row>
                <Notification severity="caution" title={T('check-connections')}>
                    {props.connections.map(img => {
                        return (
                            <div key={img.name} className="check-row">
                                <span className="check-name">{img.name}</span>
                                {img.available ?
                                    <Icon name="success" />
                                    :
                                    <Icon name="error" />
                                }
                            </div>
                        )
                    })}
                </Notification>
            </Row>
        </section>
    );
}

export default ConnectionList;
