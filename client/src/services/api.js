// Shared API client with session-cookie credentials.
import axios from 'axios';

export default axios.create({
  baseURL: import.meta.env.Config || '/api',
  withCredentials: true,
});
