import {
  createRouter,
  createWebHashHistory,
  type RouteRecordRaw,
} from "vue-router";

import MainLayout from "./layouts/MainLayout.vue";
import ImmerSiveLayout from "./layouts/ImmerSiveLayout.vue";
import Explore from "./pages/Explore.vue";
import Collections from "./pages/Collections.vue";
import About from "./pages/About.vue";
import Artwork from "./pages/Artwork.vue";
import Home from "./pages/Home.vue";

const routes: RouteRecordRaw[] = [
  {
    path: "/",
    component: MainLayout,
    children: [
      {
        path: "",
        name: "home",
        component: Home,
      },
      {
        path: "explore",
        name: "explore",
        component: Explore,
        meta: {
          title: "Explore museum",
          transition: "fade",
        },
      },
      {
        path: "collections",
        name: "collections",
        component: Collections,
      },
      {
        path: "about",
        name: "about",
        component: About,
      },
      {
        path: "/artwork",
        component: ImmerSiveLayout,
        children: [
          {
            path: "",
            name: "artwork",
            component: Artwork,
          },
        ],
      },
    ],
  },
];

export const router = createRouter({
  history: createWebHashHistory(),
  routes,
});
