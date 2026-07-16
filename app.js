// ============================================================
//  DeepLender — Полная логика (защита вынесена в protection.js)
// ============================================================

(function() {
  'use strict';

  // ----- DOM ЭЛЕМЕНТЫ -----
  const $ = id => document.getElementById(id);

  const mainContent = $('mainContent');
  const unauthBlock = $('unauthBlock');
  const loginBtn = $('loginBtn');
  const logoutBtn = $('logoutBtn');
  const signInBtn = $('signInBtn');
  const emailInput = $('emailInput');
  const passInput = $('passInput');
  const displayName = $('displayName');
  const displayStatus = $('displayStatus');
  const avatarImage = $('avatarImage');
  const bannerImage = $('bannerImage');
  const editProfileBtn = $('editProfileBtn');
  const editPanel = $('editPanel');
  const editName = $('editName');
  const editStatus = $('editStatus');
  const editAvatarUrl = $('editAvatarUrl');
  const editBannerUrl = $('editBannerUrl');
  const saveProfileBtn = $('saveProfileBtn');
  const cancelEditBtn = $('cancelEditBtn');
  const changeBgBtn = $('changeBgBtn');
  const userUidDisplay = $('userUidDisplay');
  const groupList = $('groupList');
  const createGroupBtn = $('createGroupBtn');
  const messageArea = $('messageArea');
  const messageInput = $('messageInput');
  const sendMsgBtn = $('sendMsgBtn');
  const currentChatTitle = $('currentChatTitle');
  const memberCount = $('memberCount');

  let currentUser = null;
  let currentGroupId = 'general';

  // ----- ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ -----

  function showAuthUI(user) {
    if (user) {
      mainContent.classList.remove('hidden');
      unauthBlock.classList.add('hidden');
      loginBtn.classList.add('hidden');
      logoutBtn.classList.remove('hidden');
      userUidDisplay.textContent = 'UID: ' + user.uid.slice(0, 8);
      loadUserProfile(user.uid);
      loadGroups();
      loadMessages(currentGroupId);
    } else {
      mainContent.classList.add('hidden');
      unauthBlock.classList.remove('hidden');
      loginBtn.classList.remove('hidden');
      logoutBtn.classList.add('hidden');
      userUidDisplay.textContent = 'UID: —';
    }
  }

  function loadUserProfile(uid) {
    db.collection('users').doc(uid).get().then(doc => {
      if (doc.exists) {
        const data = doc.data();
        displayName.textContent = data.name || 'Пользователь';
        displayStatus.textContent = data.status || 'онлайн';
        if (data.avatar) avatarImage.src = data.avatar;
        if (data.banner) bannerImage.src = data.banner;
        editName.value = data.name || '';
        editStatus.value = data.status || '';
        editAvatarUrl.value = data.avatar || '';
        editBannerUrl.value = data.banner || '';
      } else {
        db.collection('users').doc(uid).set({
          name: 'Пользователь',
          status: 'онлайн',
          avatar: 'https://ui-avatars.com/api/?name=User&size=80&background=1a73e8&color=fff',
          banner: 'https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?w=600&h=200&fit=crop'
        });
      }
    });
  }

  function saveUserProfile(uid) {
    const name = editName.value.trim() || 'Пользователь';
    const status = editStatus.value.trim() || 'онлайн';
    const avatar = editAvatarUrl.value.trim() || 'https://ui-avatars.com/api/?name=User&size=80&background=1a73e8&color=fff';
    const banner = editBannerUrl.value.trim() || 'https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?w=600&h=200&fit=crop';

    db.collection('users').doc(uid).set({ name, status, avatar, banner }, { merge: true }).then(() => {
      displayName.textContent = name;
      displayStatus.textContent = status;
      avatarImage.src = avatar;
      bannerImage.src = banner;
      editPanel.classList.add('hidden');
    });
  }

  function loadGroups() {
    db.collection('groups').orderBy('name').get().then(snapshot => {
      let html = '';
      snapshot.forEach(doc => {
        const data = doc.data();
        const count = data.members ? data.members.length : 0;
        html += `<div class="group-item" data-id="${doc.id}">${data.name || 'Без имени'} <span class="count">${count}</span></div>`;
      });
      if (!html) html = '<div style="opacity:0.3; padding:8px;">Нет групп. Создайте первую!</div>';
      groupList.innerHTML = html;

      document.querySelectorAll('.group-item').forEach(el => {
        el.addEventListener('click', function() {
          const id = this.dataset.id || 'general';
          currentGroupId = id;
          currentChatTitle.textContent = '📨 ' + (this.textContent.trim() || 'Чат');
          loadMessages(id);
        });
      });
    });
  }

  function loadMessages(groupId) {
    db.collection('messages')
      .where('groupId', '==', groupId)
      .orderBy('timestamp', 'asc')
      .onSnapshot(snapshot => {
        let html = '';
        snapshot.forEach(doc => {
          const data = doc.data();
          html += `<div class="message"><strong>${data.userName || 'Аноним'}</strong> ${data.text || ''}</div>`;
        });
        if (!html) html = '<div style="opacity:0.3; padding:12px;">Нет сообщений</div>';
        messageArea.innerHTML = html;
        messageArea.scrollTop = messageArea.scrollHeight;
      });
  }

  function sendMessage() {
    if (!currentUser) return;
    const text = messageInput.value.trim();
    if (!text) return;
    const userName = displayName.textContent || 'User';

    db.collection('messages').add({
      groupId: currentGroupId,
      userName: userName,
      text: text,
      timestamp: firebase.firestore.FieldValue.serverTimestamp(),
      uid: currentUser.uid
    }).then(() => {
      messageInput.value = '';
    });
  }

  function createGroup() {
    if (!currentUser) return;
    const name = prompt('Название группы:');
    if (!name) return;
    db.collection('groups').add({
      name: name,
      members: [currentUser.uid],
      created: firebase.firestore.FieldValue.serverTimestamp()
    }).then(() => loadGroups());
  }

  // ----- СЛУШАТЕЛИ АУТЕНТИФИКАЦИИ -----

  auth.onAuthStateChanged(user => {
    currentUser = user;
    showAuthUI(user);
    if (user) loadMessages(currentGroupId);
  });

  signInBtn.addEventListener('click', () => {
    const email = emailInput.value.trim();
    const pass = passInput.value.trim();
    if (!email || !pass) return alert('Введите email и пароль');
    auth.signInWithEmailAndPassword(email, pass).catch(() => {
      auth.createUserWithEmailAndPassword(email, pass).catch(err => alert('Ошибка: ' + err.message));
    });
  });

  loginBtn.addEventListener('click', () => {
    unauthBlock.classList.remove('hidden');
    mainContent.classList.add('hidden');
  });

  logoutBtn.addEventListener('click', () => auth.signOut());

  // ----- РЕДАКТИРОВАНИЕ ПРОФИЛЯ -----

  editProfileBtn.addEventListener('click', () => editPanel.classList.toggle('hidden'));
  cancelEditBtn.addEventListener('click', () => editPanel.classList.add('hidden'));
  saveProfileBtn.addEventListener('click', () => {
    if (currentUser) saveUserProfile(currentUser.uid);
  });

  // ----- СМЕНА ФОНА -----

  changeBgBtn.addEventListener('click', () => {
    const r = Math.floor(Math.random() * 255);
    const g = Math.floor(Math.random() * 255);
    const b = Math.floor(Math.random() * 255);
    document.body.style.background = `rgb(${r}, ${g}, ${b})`;
  });

  // ----- ОТПРАВКА СООБЩЕНИЙ -----

  sendMsgBtn.addEventListener('click', sendMessage);
  messageInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') sendMessage();
  });

  // ----- СОЗДАНИЕ ГРУПП -----

  createGroupBtn.addEventListener('click', createGroup);

  // ----- ДЕМО-ДАННЫЕ (если нет групп) -----

  setTimeout(() => {
    db.collection('groups').get().then(snap => {
      if (snap.empty) {
        db.collection('groups').add({
          name: 'Общий',
          members: ['demo'],
          created: firebase.firestore.FieldValue.serverTimestamp()
        });
        db.collection('groups').add({
          name: 'Игровой',
          members: ['demo'],
          created: firebase.firestore.FieldValue.serverTimestamp()
        });
      }
    });
  }, 800);

  console.log('✅ DeepLender запущен (защита активна)');
})();