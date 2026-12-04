import axios from 'axios'
import constants from './constants'

let service = {
    build: (repo) => {
        return axios.post(constants.baseUrl + 'build', {repo: repo});
    },

    buildList: () => {
        return axios.get(constants.baseUrl + 'builds');
    },

    buildGet: (buildId) => {
        return axios.get(constants.baseUrl + 'builds/' + buildId);
    },

    buildDelete: (buildId) => {
        return axios.delete(constants.baseUrl + 'builds/' + buildId);
    },

    repoList: () => {
        return axios.get(constants.baseUrl + 'repos');
    },

    repoCreate: (repo, branch, keyId) => {
        return axios.post(constants.baseUrl + 'repos', {repo: repo, branch: branch, keyId: keyId});
    },

    repoDelete: (repoId, deleteBuilds) => {
        return axios.post(constants.baseUrl + 'repos/delete', {id: repoId, deleteBuilds: deleteBuilds});
    },

    imageList: () => {
        return axios.get(constants.baseUrl + 'check/images');
    },

    connectionList: () => {
        return axios.get(constants.baseUrl + 'check/connections');
    },

    systemMonitor: () => {
        return axios.get(constants.baseUrl + 'system');
    },

    systemEnvironment: () => {
        return axios.get(constants.baseUrl + 'system/environment');
    },

    keysList: () => {
        return axios.get(constants.baseUrl + 'keys');
    },

    keysCreate: (key) => {
        return axios.post(constants.baseUrl + 'keys', key);
    },
}

export default service
