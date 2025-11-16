const chatForm = document.getElementById('chat-form');
const roomName = document.querySelector('.chat-sidebar h2');
const userList = document.getElementById('users');
const numUsers = document.getElementById('num-users');
const socket = io();

// Get username and room from URL
const { username, room } = Qs.parse(location.search, {
    ignoreQueryPrefix: true
});

// room name and users setup
socket.on('roomUsers', ({ room, users }) => {
    let num = 0;
    roomName.innerText = room;
    userList.innerHTML = '';
    users.forEach(user => {
        num++;
        const li = document.createElement('li');
        li.innerText = user.username;
        userList.appendChild(li);
    });

    numUsers.innerText = num;
});

socket.emit('joinRoom', { username, room });

socket.on('message', msg => {
    console.log(msg);
    outputMessage(msg);
})

chatForm.addEventListener('submit', e => {
    e.preventDefault();
    const msg = e.target.elements.msg.value;

    // Emit the message to the server
    socket.emit('chatMessage', msg);

    // clear input
    e.target.elements.msg.value = '';
    e.target.elements.msg.focus();
})

// output the message to the chat window
function outputMessage(msg) {
    const chatMessages = document.querySelector('.chat-messages');
    const div = document.createElement('div');
    div.classList.add('message');
    div.innerHTML = `<p class="meta">${msg.username} <span>${msg.time}</span></p>
                     <p class="text">${msg.text}</p>`;
    chatMessages.appendChild(div);
    
    // Scroll down
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

