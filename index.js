const express = require('express');
const path = require('path');
const socketIo = require('socket.io');
const formatMessage = require('./utils/formatMessage');
const { userJoin, getCurrentUser, userLeave, getRoomUsers } = require('./utils/users');

const app = express();

const botName = 'ChatBot';

const server = app.listen(3000, () => {
    console.log('Server is running on port 3000');
})

const io = socketIo(server);

// serve files from the 'public' directory statically
app.use(express.static(path.join(__dirname, 'public')));

io.on('connection', (socket) => {
    socket.on('joinRoom', ({ username, room }) => {
        const user = userJoin(socket.id, username, room);
        socket.join(user.room);

        // welcome current user
        socket.emit('message', formatMessage(botName, 'Welcome to our chat app!'));
    
        // broadcast when a user connects
        socket.broadcast.to(user.room).emit('message', formatMessage(botName, `A ${user.username} has joined the chat!`));

        // send users and room info
        io.to(user.room).emit('roomUsers', {
            room: user.room,
            users: getRoomUsers(user.room)
        });
    })
    

    socket.on('chatMessage', (msg) => {
        const user = getCurrentUser(socket.id);
        io.to(user.room).emit('message', formatMessage(user.username, msg));
    })

    // runs when a user disconnects
    socket.on('disconnect', () => {
        const user = userLeave(socket.id);
        console.log("===============================")
        console.log(user)
        console.log("===============================")
        io.to(user.room).emit('message', formatMessage(botName, `A ${user.username} has left the chat`));

        // send users and room info
        io.to(user.room).emit('roomUsers', {
            room: user.room,
            users: getRoomUsers(user.room)
        });
    })
})
