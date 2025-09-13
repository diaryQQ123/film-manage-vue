import { ElMessage } from "element-plus";
import { createRouter, createWebHistory } from "vue-router";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      component: () => import("@/views/Manager.vue"),
      redirect: "/home",
      children: [
        {
          path: "person",
          component: () => import("@/views/manager/Person.vue"),
          meta: {
            requireAuth: true,
            roles: ["USER", "ADMIN"],
          },
        },
        {
          path: "password",
          component: () => import("@/views/manager/Password.vue"),
          meta: {
            requireAuth: true,
            roles: ["USER", "ADMIN"],
          },
        },
        {
          path: "home",
          component: () => import("@/views/manager/Home.vue"),
          meta: {
            requireAuth: true,
            roles: ["USER", "ADMIN"],
          },
        },
        {
          path: "admin",
          component: () => import("@/views/manager/Admin.vue"),
          meta: {
            requireAuth: true,
            roles: ["ADMIN"],
          },
        },
        {
          path: "notice",
          component: () => import("@/views/manager/Notice.vue"),
          meta: {
            requireAuth: true,
            roles: ["ADMIN"],
          },
        },
        {
          path: "category",
          component: () => import("@/views/manager/Category.vue"),
          meta: {
            requireAuth: true,
            roles: ["ADMIN"],
          },
        },
        {
          path: "information",
          component: () => import("@/views/manager/information.vue"),
          meta: {
            requireAuth: true,
            roles: ["ADMIN"],
          },
        },
        {
          path: "comment",
          component: () => import("@/views/manager/Comment.vue"),
          meta: {
            requireAuth: true,
            roles: ["ADMIN"],
          },
        },
        {
          path: "list",
          component: () => import("@/views/user/FilmView.vue"),
          meta: {
            requireAuth: true,
            roles: ["USER"],
          },
        },
        {
          path: "detail",
          component: () => import("@/views/user/FilmDetail.vue"),
          meta: {
            requireAuth: true,
            roles: ["USER"],
          },
        },
      ],
    },
    {
      path: "/login",
      component: () => import("@/views/Login.vue"),
      meta: {
        requireAuth: false,
        roles: ["ADMIN", "USER"],
      },
    },
    {
      path: "/register",
      component: () => import("@/views/Register.vue"),
      meta: {
        requireAuth: false,
        roles: ["ADMIN","USER"],
      },
    },
  ],
});
// 继续上面的路由配置...

// 路由守卫
router.beforeEach((to, from, next) => {
  // 1. 获取当前登录用户信息（从本地存储或Pinia/Vuex中获取）
  const user = JSON.parse(localStorage.getItem("system-user")) || null;

  // 2. 未登录用户访问受保护路由 → 跳转到登录页
  if (to.meta.requireAuth && !user) {
    next("/login");
    return;
  }

  // 3. 已登录用户 → 检查角色权限
  if (to.meta.requireAuth && user) {
    // 检查目标路由是否允许当前用户角色访问
    const hasPermission = to.meta.roles.includes(user.role);
    if (hasPermission) {
      next(); // 有权限 → 放行
    } else {
      next("/home"); // 无权限 → 跳转到403页面
    }
    return;
  }
  // 4. 公共路由直接放行
  next();
});

export default router;
