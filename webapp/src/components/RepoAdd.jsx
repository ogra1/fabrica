import React from 'react';
import {Button, Card, Form, Input, Row, Select} from "@canonical/react-components";
import {T} from "./Utils";

function RepoAdd(props) {
    const data = props.keys.map(k => {
        return {
            label: k.name, value: k.id
        }
    })
    data.unshift({label: '', value: ''})

    return (
        <Row>
            <Card>
                <Form>
                    <Input onChange={e => props.onChange(e.target.value)} type="text" id="repo" placeholder="https://github.com/ogra1/fabrica.git" label={T('git-repo')} value={props.repo}/>
                    <Input onChange={e => props.onChangeBranch(e.target.value)} type="text" id="branch" placeholder={T('branch')} label={T('git-branch')} value={props.branch}/>
                    <Select onChange={e => props.onChangeKeyId(e.target.value)} label={T('repo-key')} name="keyId" defaultValue={props.keyId} options={data}/>
                    <Button onClick={props.onClick} appearance="positive">{T('add')}</Button>
                    <Button onClick={props.onCancel} appearance="neutral">{T('cancel')}</Button>
                </Form>
            </Card>
        </Row>
    );
}

export default RepoAdd;
