import {describe, it, expect, vi} from 'vitest';
import {render, screen} from '@testing-library/react';
import App from './App';

// Stub the fabrica API so the smoke test doesn't need a running backend.
vi.mock('./components/api', () => ({
    default: {
        systemEnvironment: () => Promise.resolve({data: {record: {version: '0.2.0', arch: 'amd64'}}}),
        systemMonitor: () => Promise.resolve({data: {record: {cpu: 1.2, memory: 3.4, disk: 5.6}}}),
        repoList: () => Promise.resolve({data: {records: []}}),
        buildList: () => Promise.resolve({data: {records: []}}),
        keysList: () => Promise.resolve({data: {records: []}}),
        imageList: () => Promise.resolve({data: {records: [{name: 'fabrica-core26', available: true}]}}),
        connectionList: () => Promise.resolve({data: {records: [{name: 'lxd', available: true}]}}),
    },
}));

describe('App', () => {
    it('renders the home page sections', async () => {
        render(<App />);
        expect(await screen.findByText('Watched repositories')).toBeInTheDocument();
        expect(screen.getByText('Latest builds')).toBeInTheDocument();
    });
});
