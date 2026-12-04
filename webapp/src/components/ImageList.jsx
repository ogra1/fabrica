import React from 'react';
import {T} from "./Utils";
import {Row, Notification} from "@canonical/react-components";
import {Icon} from "./Icon";

function ImageList(props) {
    return (
        <section className="col-12">
            <Row>
                <Notification severity="caution" title={T('loading-images')}>
                    {props.images.map(img => {
                        return (
                            <div key={img.name} className="check-row">
                                <span className="check-name">{img.name}</span>
                                {img.available ?
                                    <Icon name="success" />
                                    :
                                    <Icon name="spinner" className="check-spin" />
                                }
                            </div>
                        )
                    })}
                </Notification>
            </Row>
        </section>
    );
}

export default ImageList;
