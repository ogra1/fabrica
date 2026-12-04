import React from 'react';
import {Button, Card, Form, Input, Row} from "@canonical/react-components";
import {T} from "./Utils";

function KeysAdd(props) {
    const onChangeName = (value) => {
        props.onChange('name', value)
    }
    const onChangeFile = (e) => {
        const file = e.target.files[0];
        if (!file) {
            return;
        }

        const reader = new FileReader();
        reader.onload = (upload) => {
            props.onChange('data', upload.target.result.split(',')[1])
        }
        reader.readAsDataURL(file);
    }
    const onChangePassword = (value) => {
        props.onChange('password', value)
    }

    return (
        <Row>
            <Card>
                <Form>
                    <Input onChange={e => onChangeName(e.target.value)} type="text" id="name" placeholder={T('key-name-help')} label={T('key-name')} value={props.record.name || ''}/>
                    <Input onChange={onChangeFile} type="file" id="privateKey" label={T('private-key')} />
                    <Input onChange={e => onChangePassword(e.target.value)} type="password" id="password" placeholder={T('private-key-password-help')} label={T('private-key-password')} value={props.record.password || ''}/>
                    <Button onClick={props.onClick} appearance="positive">{T('add')}</Button>
                    <Button onClick={props.onCancel} appearance="neutral">{T('cancel')}</Button>
                </Form>
            </Card>
        </Row>
    );
}

export default KeysAdd;
