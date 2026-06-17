import { createRouter, createWebHistory } from "vue-router";
import TicketsView from "@/views/TicketsView.vue";
import CustomersView from "@/views/CustomersView.vue";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: "/", redirect: "/tickets" },
    {
      path: "/tickets",
      component: TicketsView,
      meta: { title: "Support Tickets" },
    },
    {
      path: "/customers",
      component: CustomersView,
      meta: { title: "Customers" },
    },
  ],
});

router.beforeEach((to) => {
  document.title = `${to.meta.title ?? "App"} | Plexys`;
});

export default router;
