import createElement from '../utils/CreateElement';
import sendRequest from '../utils/sendRequest';
import formatDate from '../utils/formatDate';

function createModal(headerText, titleText = '', descText = '') {
  const back = createElement('div', 'modal-back');

  const container = createElement('div', 'modal-container');
  const header = createElement('header', 'modal-header', headerText);
  container.appendChild(header);

  const modalBody = createElement('main', 'modal-body');
  const modalTitle = createElement('div', 'modal-ticket-title');
  const titleHeader = createElement('div', 'modal-title-header', 'Краткое описание');
  const titleInput = createElement('textarea', 'modal-input-title');
  titleInput.setAttribute('aria-label', 'Ticket Title');
  titleInput.value = titleText;
  modalTitle.appendChild(titleHeader);
  modalTitle.appendChild(titleInput);

  const modalDesc = createElement('div', 'modal-ticket-desc');
  const descHeader = createElement('div', 'modal-desc-header', 'Подробное описание');
  const descInput = createElement('textarea', 'modal-input-desc');
  descInput.setAttribute('aria-label', 'Ticket Description');
  descInput.value = descText;
  modalDesc.appendChild(descHeader);
  modalDesc.appendChild(descInput);

  modalBody.appendChild(modalTitle);
  modalBody.appendChild(modalDesc);

  container.appendChild(modalBody);

  const actions = createElement('div', 'modal-actions');
  const cancelBtn = createElement('button', 'modal-cancel btn', 'Отмена');
  cancelBtn.type = 'button';
  const confirmBtn = createElement('button', 'modal-confirm btn', 'Ок');
  confirmBtn.type = 'button';

  actions.appendChild(cancelBtn);
  actions.appendChild(confirmBtn);

  container.appendChild(actions);

  back.appendChild(container);

  document.body.appendChild(back);

  return back;
}

function createTicket(data) {
  const ticket = createElement('li', 'ticket');
  ticket.id = data.id;

  const ticketBody = createElement('div', 'ticket-body');
  const checkbox = createElement('input', 'ticket-checkbox ticket-btn');
  checkbox.type = 'checkbox';
  checkbox.setAttribute('aria-label', 'Ticket Checkbox');
  checkbox.checked = data.status;
  const title = createElement('div', 'ticket-title', data.name);
  const created = createElement('div', 'ticket-time', formatDate(data.created));
  const editBtn = createElement('button', 'ticket-edit ticket-btn', '✎');
  editBtn.type = 'button';
  const delBtn = createElement('button', 'ticket-delete ticket-btn', 'X');
  delBtn.type = 'button';

  ticketBody.appendChild(checkbox);
  ticketBody.appendChild(title);
  ticketBody.appendChild(created);
  ticketBody.appendChild(editBtn);
  ticketBody.appendChild(delBtn);

  const description = createElement('div', 'ticket-description hidden');

  ticket.appendChild(ticketBody);
  ticket.appendChild(description);
  return ticket;
}

export default function allTickets(ticketList, parent) {
  ticketList.forEach((t) => {
    const ticket = createTicket(t);

    parent.appendChild(ticket);
  });
}

export function addTicket(ticketList) {
  let modal = createModal('Добавить тикет');

  modal.addEventListener('click', (e) => {
    if (!e.target.closest('.modal-container') || e.target.closest('.modal-cancel')) {
      modal.remove();
      return;
    }

    if (!e.target.closest('.modal-confirm')) return;

    const targetModal = e.target.closest('.modal-container');
    const titleText = targetModal.querySelector('.modal-input-title');

    if (!titleText.value.trim()) {
      titleText.classList.add('bad-status');
      return;
    }

    const descText = targetModal.querySelector('.modal-input-desc');

    sendRequest('createTicket', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: titleText.value.trim(),
        description: descText.value.trim(),
      }),
    })
      .then((data) => {
        const createdTicket = createTicket(data);
        ticketList.appendChild(createdTicket);
        modal.remove();
        modal = null;
      })
      .catch((err) => console.error('Ошибка при создании тикета: ', err));
  });

  modal.addEventListener('input', (e) => {
    const titleText = e.target.closest('.modal-input-title');

    if (!titleText) return;

    titleText.classList.remove('bad-status');
  });
}

export function editTicket(ticket, parent) {
  if (!ticket.id) {
    window.alert('Target ticket have no id!!!');
    return;
  }

  const ticketId = ticket.id;
  let targetTitleText;
  let targetDescText;
  let modal;

  sendRequest(
    'ticketById',
    {
      method: 'GET',
    },
    ticketId,
  )
    .then((data) => {
      targetTitleText = data.name;
      targetDescText = data.description;
      modal = createModal('Изменить тикет', targetTitleText, targetDescText);

      modal.addEventListener('click', (e) => {
        if (!e.target.closest('.modal-container') || e.target.closest('.modal-cancel')) {
          modal.remove();
          return;
        }

        if (!e.target.closest('.modal-confirm')) return;

        const targetModal = e.target.closest('.modal-container');
        const titleText = targetModal.querySelector('.modal-input-title');

        if (!titleText.value.trim()) {
          titleText.classList.add('bad-status');
          return;
        }

        const descText = targetModal.querySelector('.modal-input-desc');

        sendRequest(
          'updateById',
          {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              name: titleText.value.trim(),
              description: descText.value.trim(),
            }),
          },
          ticketId,
        )
          .then((data) => {
            while (parent.firstChild) {
              parent.removeChild(parent.firstChild);
            }
            allTickets(data, parent);
            modal.remove();
            modal = null;
          })
          .catch((err) => console.log(err));
      });

      modal.addEventListener('input', (e) => {
        const titleText = e.target.closest('.modal-input-title');

        if (!titleText) return;

        titleText.classList.remove('bad-status');
      });
    })
    .catch((err) => console.log(err));
}

export function deleteTicket(ticket) {
  if (!ticket.id) {
    window.alert('Target ticket have no id!!!');
    return;
  }

  const ticketId = ticket.id;

  const modal = createElement('div', 'modal-back');

  const container = createElement('div', 'modal-container');
  const header = createElement('header', 'modal-header', 'Удалить тикет');
  container.appendChild(header);

  const modalTitle = createElement(
    'div',
    'modal-ticket-title',
    'Вы уверены, что хотите удалить тикет? Это действие необратимо.',
  );

  container.appendChild(modalTitle);

  const actions = createElement('div', 'modal-actions');
  const cancelBtn = createElement('button', 'modal-cancel btn', 'Отмена');
  cancelBtn.type = 'button';
  const confirmBtn = createElement('button', 'modal-confirm btn', 'Ок');
  confirmBtn.type = 'button';

  actions.appendChild(cancelBtn);
  actions.appendChild(confirmBtn);

  container.appendChild(actions);

  modal.appendChild(container);

  document.body.appendChild(modal);

  modal.addEventListener('click', (e) => {
    if (!e.target.closest('.modal-container') || e.target.closest('.modal-cancel')) {
      modal.remove();
      return;
    }

    if (!e.target.closest('.modal-confirm')) return;

    sendRequest(
      'deleteById',
      {
        method: 'DELETE',
      },
      ticketId,
    )
      .then(() => {
        ticket.remove();
        modal.remove();
      })
      .catch((err) => console.log(err));
  });
}

export function toggleTicketStatus(ticket, parent) {
  if (!ticket.id) {
    window.alert('Target ticket have no id!!!');
    return;
  }

  const ticketId = ticket.id;
  const checkbox = ticket.querySelector('.ticket-checkbox');
  const invertedStatus = checkbox.checked;

  sendRequest(
    'updateById',
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        status: invertedStatus,
      }),
    },
    ticketId,
  )
    .then((data) => {
      while (parent.firstChild) {
        parent.removeChild(parent.firstChild);
      }
      allTickets(data, parent);
    })
    .catch((err) => console.log(err));
}

export function showDescription(ticket) {
  if (!ticket.id) {
    window.alert('Target ticket have no id!!!');
    return;
  }

  const ticketId = ticket.id;
  const ticketDesc = ticket.querySelector('.ticket-description');

  sendRequest(
    'ticketById',
    {
      method: 'GET',
    },
    ticketId,
  )
    .then((data) => {
      if (data.description) {
        ticketDesc.textContent = data.description;
        ticketDesc.classList.remove('hidden');
      } else {
        ticketDesc.classList.add('hidden');
      }
    })
    .catch((err) => console.log(err));
}
