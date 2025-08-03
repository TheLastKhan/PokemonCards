<script>

import { RouterLink, RouterView } from 'vue-router'
// import Pokemon from '@/components/Pokemon.vue'

export default {
  name: 'App',
  components: {
    RouterView,
  }
};

</script>

<template>

  <div id="app">
    <RouterView />
  </div>

</template>

<style>

#app {
  max-width: none;
  margin: 0px;
  padding: 0px;
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}

* {
  margin: 0px;
  padding: 0px;
  box-sizing: border-box;
}

html, body {
  width: 100%;
  height: 100%;
  margin: 0px;
  padding: 0px;
  min-height: 100vh;
  display: flex;
  justify-content: center;
  /* background-color: lightsteelblue; */
  /* background-color:darkslateblue; */
}

#app {
  width: 100%;
  min-height: 100vh;
  margin: 0;
  padding: 0;
  display: flex;
  justify-content: center;
  background-color: black;
}

</style>





