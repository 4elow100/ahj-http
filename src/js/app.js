import allTickets, { addTicket, deleteTicket, editTicket, showDescription, toggleTicketStatus } from './Ticket';
import { BASE_URL } from '../utils/config';

document.addEventListener('DOMContentLoaded', () => {
  const helpDeskBody = document.querySelector('.main-container');
  const ticketList = helpDeskBody.querySelector('.ticket-list');

  fetch(`${BASE_URL}/?method=allTickets`, {
    method: 'GET',
  })
    .then((response) => response.json())
    .then((data) => allTickets(data, ticketList))
    .catch((err) => console.log(err));

  helpDeskBody.addEventListener('click', (e) => {
    const list = e.target.closest('.ticket-list');
    const addBtn = e.target.closest('.add-ticket-btn');

    if (!addBtn && !list) return;

    if (list && !list.querySelector('.ticket')) return;

    const ticket = e.target.closest('.ticket');

    if (addBtn) {
      addTicket(ticketList);
      return;
    }

    if (ticket) {
      if (e.target.closest('.ticket-checkbox')) {
        e.preventDefault();
        toggleTicketStatus(ticket, ticketList);
        return;
      }

      if (e.target.closest('.ticket-edit')) {
        editTicket(ticket, ticketList);
        return;
      }

      if (e.target.closest('.ticket-delete')) {
        deleteTicket(ticket);
        return;
      }

      const ticketDesc = ticket.querySelector('.ticket-description');

      if (ticketDesc.classList.contains('hidden')) {
        showDescription(ticket);
      } else {
        ticketDesc.classList.add('hidden');
      }
    }
  });
});
