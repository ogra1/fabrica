import React from 'react';
import {Card, Row, Col} from "@canonical/react-components";

function DetailsCard(props) {
    return (
        <Card>
            {props.fields.map(f => {
                return (
                    <Row key={f.label} className="details-row">
                        <Col small={1} medium={2} size={3} className="details-label">{f.label}:</Col>
                        <Col small={3} medium={4} size={9} className="field_value">{f.value}</Col>
                    </Row>
                )
            })}
        </Card>
    );
}

export default DetailsCard;
