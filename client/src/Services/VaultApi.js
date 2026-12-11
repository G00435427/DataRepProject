import axios from 'axios';

const vaultApi = axios.create({
    baseURL: 'http://localhost:4000/api/vault'
});

export default vaultApi;