const localStorage = {
  data: {
    maskforge_user: JSON.stringify({
      organizationId: { _id: '6b3492410dffab42707139c7' }
    })
  },
  getItem(key) { return this.data[key]; }
};

const user = JSON.parse(localStorage.getItem('maskforge_user'));
console.log('User orgId test:', user.organizationId._id);
