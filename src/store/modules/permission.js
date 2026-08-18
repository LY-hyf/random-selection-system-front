const state = {
  routes: []
}

const mutations = {
  SET_ROUTES: (state, routes) => {
    state.routes = routes
  }
}

const actions = {
  generateRoutes({ commit }, permissions) {
    return new Promise(resolve => {
      commit('SET_ROUTES', permissions)
      resolve(permissions)
    })
  }
}

const getters = {
  routes: state => state.routes
}

export default {
  namespaced: true,
  state,
  mutations,
  actions,
  getters
}