import { BASE_URL } from './config';

export default function sendRequest(method, initDict, ticketId) {
  let url = `${BASE_URL}/?method=${method}`;
  if (ticketId) {
    url += `&id=${ticketId}`;
  }

  return fetch(url, initDict).then((response) => {
    if (!response.ok) {
      throw new Error(`Ошибка: ${response.status}`);
    }
    if (response.status === 204) {
      return null;
    }
    return response.json();
  });
}
