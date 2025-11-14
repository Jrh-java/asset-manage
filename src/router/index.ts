import type { RouteRecordRaw } from "vue-router"
import { createRouter } from "vue-router"
import { routerConfig } from "@/router/config"
import { registerNavigationGuard } from "@/router/guard"
import { flatMultiLevelRoutes } from "./helper"

const Layouts = () => import("@/layouts/index.vue")

/**
 * @name 常驻路由
 * @description 除了 redirect/403/404/login 等隐藏页面，其他页面建议设置唯一的 Name 属性
 */
export const constantRoutes: RouteRecordRaw[] = [
  {
    path: "/redirect",
    component: Layouts,
    meta: {
      hidden: true
    },
    children: [
      {
        path: ":path(.*)",
        component: () => import("@/pages/redirect/index.vue")
      }
    ]
  },
  {
    path: "/403",
    component: () => import("@/pages/error/403.vue"),
    meta: {
      hidden: true
    }
  },
  {
    path: "/404",
    component: () => import("@/pages/error/404.vue"),
    meta: {
      hidden: true
    },
    alias: "/:pathMatch(.*)*"
  },
  {
    path: "/login",
    component: () => import("@/pages/login/index.vue"),
    meta: {
      hidden: true
    }
  },
  {
    path: "/",
    component: Layouts,
    redirect: "/dashboard",
    children: [
      {
        path: "dashboard",
        component: () => import("@/pages/dashboard/index.vue"),
        name: "Dashboard",
        meta: {
          title: "首页",
          svgIcon: "dashboard",
          affix: true
        }
      }
    ]
  },
  // {
  //   path: "/demo",
  //   component: Layouts,
  //   redirect: "/demo/unocss",
  //   name: "Demo",
  //   meta: {
  //     title: "示例集合",
  //     elIcon: "DataBoard"
  //   },
  //   children: [
  //     {
  //       path: "unocss",
  //       component: () => import("@/pages/demo/unocss/index.vue"),
  //       name: "UnoCSS",
  //       meta: {
  //         title: "UnoCSS"
  //       }
  //     },
  //     {
  //       path: "element-plus",
  //       component: () => import("@/pages/demo/element-plus/index.vue"),
  //       name: "ElementPlus",
  //       meta: {
  //         title: "Element Plus",
  //         keepAlive: true
  //       }
  //     },
  //     {
  //       path: "vxe-table",
  //       component: () => import("@/pages/demo/vxe-table/index.vue"),
  //       name: "VxeTable",
  //       meta: {
  //         title: "Vxe Table",
  //         keepAlive: true
  //       }
  //     },
  //     {
  //       path: "level2",
  //       component: () => import("@/pages/demo/level2/index.vue"),
  //       redirect: "/demo/level2/level3",
  //       name: "Level2",
  //       meta: {
  //         title: "二级路由",
  //         alwaysShow: true
  //       },
  //       children: [
  //         {
  //           path: "level3",
  //           component: () => import("@/pages/demo/level2/level3/index.vue"),
  //           name: "Level3",
  //           meta: {
  //             title: "三级路由",
  //             keepAlive: true
  //           }
  //         }
  //       ]
  //     },
  //     {
  //       path: "composable-demo",
  //       redirect: "/demo/composable-demo/use-fetch-select",
  //       name: "ComposableDemo",
  //       meta: {
  //         title: "组合式函数"
  //       },
  //       children: [
  //         {
  //           path: "use-fetch-select",
  //           component: () => import("@/pages/demo/composable-demo/use-fetch-select.vue"),
  //           name: "UseFetchSelect",
  //           meta: {
  //             title: "useFetchSelect"
  //           }
  //         },
  //         {
  //           path: "use-fullscreen-loading",
  //           component: () => import("@/pages/demo/composable-demo/use-fullscreen-loading.vue"),
  //           name: "UseFullscreenLoading",
  //           meta: {
  //             title: "useFullscreenLoading"
  //           }
  //         },
  //         {
  //           path: "use-watermark",
  //           component: () => import("@/pages/demo/composable-demo/use-watermark.vue"),
  //           name: "UseWatermark",
  //           meta: {
  //             title: "useWatermark"
  //           }
  //         }
  //       ]
  //     }
  //   ]
  // },
  {
    path: "/supplier-management",
    component: Layouts,
    redirect: "/supplier-management/supplier",
    name: "SupplierManagement",
    meta: {
      title: "供应商管理",
      elIcon: "Shop"
    },
    children: [
      {
        path: "supplier",
        component: () => import("@/pages/supplier-management/supplier/index.vue"),
        name: "Supplier",
        meta: {
          title: "供应商",
          keepAlive: true
        }
      },
      {
        path: "equipment-manufacturer",
        component: () => import("@/pages/supplier-management/equipment-manufacturer/index.vue"),
        name: "EquipmentManufacturer",
        meta: {
          title: "设备厂商",
          keepAlive: true
        }
      }
    ]
  },
  {
    path: "/spare-parts-management",
    component: Layouts,
    redirect: "/spare-parts-management/spare-parts",
    name: "SparePartsManagement",
    meta: {
      title: "备品备件管理",
      elIcon: "Box"
    },
    children: [
      {
        path: "warehouse-location",
        component: () => import("@/pages/spare-parts-management/warehouse-location/index.vue"),
        name: "WarehouseLocation",
        meta: {
          title: "库房库位管理",
          keepAlive: true
        }
      },
      {
        path: "spare-parts",
        component: () => import("@/pages/spare-parts-management/spare-parts/index.vue"),
        name: "SpareParts",
        meta: {
          title: "备件管理",
          keepAlive: true
        }
      },
      {
        path: "purchase-request",
        component: () => import("@/pages/spare-parts-management/purchase-request/index.vue"),
        name: "PurchaseRequest",
        meta: {
          title: "采购申请",
          keepAlive: true
        }
      },
      {
        path: "purchase-approval",
        component: () => import("@/pages/spare-parts-management/purchase-approval/index.vue"),
        name: "PurchaseApproval",
        meta: {
          title: "采购审批",
          keepAlive: true
        }
      },
      {
        path: "arrival-warehousing",
        component: () => import("@/pages/spare-parts-management/arrival-warehousing/index.vue"),
        name: "ArrivalWarehousing",
        meta: {
          title: "到货入库",
          keepAlive: true
        }
      },
      {
        path: "real-time-inventory",
        component: () => import("@/pages/spare-parts-management/real-time-inventory/index.vue"),
        name: "RealTimeInventory",
        meta: {
          title: "实时库存",
          keepAlive: true
        }
      },
      {
        path: "inbound-records",
        component: () => import("@/pages/spare-parts-management/inbound-records/index.vue"),
        name: "InboundRecords",
        meta: {
          title: "入库记录",
          keepAlive: true
        }
      },
      {
        path: "outbound-records",
        component: () => import("@/pages/spare-parts-management/outbound-records/index.vue"),
        name: "OutboundRecords",
        meta: {
          title: "出库记录",
          keepAlive: true
        }
      },
      {
        path: "transfer-records",
        component: () => import("@/pages/spare-parts-management/transfer-records/index.vue"),
        name: "TransferRecords",
        meta: {
          title: "移库记录",
          keepAlive: true
        }
      }

    ]
  },
  {
    path: "/equipment-management",
    component: Layouts,
    redirect: "/equipment-management/equipment-type",
    name: "EquipmentManagement",
    meta: {
      title: "设备管理",
      elIcon: "Operation"
    },
    children: [
      {
        path: "equipment-type",
        component: () => import("@/pages/equipment-management/equipment-type/index.vue"),
        name: "EquipmentType",
        meta: {
          title: "设备类型",
          keepAlive: true
        }
      },
      {
        path: "equipment-files",
        component: () => import("@/pages/equipment-management/equipment-files/index.vue"),
        name: "EquipmentFiles",
        meta: {
          title: "设备档案",
          keepAlive: true
        }
      },
      {
        path: "purchase-request",
        component: () => import("@/pages/equipment-management/purchase-request/index.vue"),
        name: "EquipmentPurchaseRequest",
        meta: {
          title: "设备采购申请",
          keepAlive: true
        }
      },
      {
        path: "purchase-approval",
        component: () => import("@/pages/equipment-management/purchase-approval/index.vue"),
        name: "EquipmentPurchaseApproval",
        meta: {
          title: "设备采购申请审批",
          keepAlive: true
        }
      }
      // {
      //   path: "equipment-purchase",
      //   component: () => import("@/pages/equipment-management/equipment-purchase/index.vue"),
      //   name: "EquipmentPurchase",
      //   meta: {
      //     title: "设备采购",
      //     keepAlive: true
      //   }
      // },
      // {
      //   path: "arrival-inspection",
      //   component: () => import("@/pages/equipment-management/arrival-inspection/index.vue"),
      //   name: "ArrivalInspection",
      //   meta: {
      //     title: "设备到货质检",
      //     keepAlive: true
      //   }
      // },
      // {
      //   path: "inspection-records",
      //   component: () => import("@/pages/equipment-management/inspection-records/index.vue"),
      //   name: "InspectionRecords",
      //   meta: {
      //     title: "设备到货质检记录",
      //     keepAlive: true
      //   }
      // }
    ]
  },
  
  {
    path: "/equipment-repair",
    component: Layouts,
    redirect: "/equipment-repair/repair-flow-chart",
    name: "EquipmentRepair",
    meta: {
      title: "设备维修",
      elIcon: "Tools"
    },
    children: [

      {
        path: "fault-type",
        component: () => import("@/pages/equipment-repair/fault-type/index.vue"),
        name: "FaultType",
        meta: {
          title: "故障类型",
          keepAlive: true
        }
      },
      {
        path: "fault-report",
        component: () => import("@/pages/equipment-repair/fault-report/index.vue"),
        name: "FaultReport",
        meta: {
          title: "故障报修",
          keepAlive: true
        }
      },
      {
        path: "repair-approval",
        component: () => import("@/pages/equipment-repair/repair-approval/index.vue"),
        name: "RepairApproval",
        meta: {
          title: "报修审批",
          keepAlive: true,
          roles: ["admin"]
        }
      },
      {
        path: "repair-dispatch",
        component: () => import("@/pages/equipment-repair/repair-dispatch/index.vue"),
        name: "RepairDispatch",
        meta: {
          title: "维修派工",
          keepAlive: true
        }
      },
      {
        path: "internal-repair-order",
        component: () => import("@/pages/equipment-repair/internal-repair-order/index.vue"),
        name: "InternalRepairOrder",
        meta: {
          title: "内部维修工单",
          keepAlive: true
        }
      },
      {
        path: "external-repair-order",
        component: () => import("@/pages/equipment-repair/external-repair-order/index.vue"),
        name: "ExternalRepairOrder",
        meta: {
          title: "委外维修工单",
          keepAlive: true
        }
      },
      {
        path: "repair-records",
        component: () => import("@/pages/equipment-repair/repair-records/index.vue"),
        name: "RepairRecords",
        meta: {
          title: "维修记录",
          keepAlive: true
        }
      }
    ]
  },
  {
    path: "/equipment-maintenance",
    component: Layouts,
    redirect: "/equipment-maintenance/maintenance-items",
    name: "EquipmentMaintenance",
    meta: {
      title: "设备保养",
      elIcon: "Brush"
    },
    children: [
      {
        path: "maintenance-items",
        component: () => import("@/pages/equipment-maintenance/maintenance-items/index.vue"),
        name: "MaintenanceItems",
        meta: {
          title: "保养项目",
          keepAlive: true
        }
      },
      {
        path: "maintenance-plans",
        component: () => import("@/pages/equipment-maintenance/maintenance-plans/index.vue"),
        name: "MaintenancePlans",
        meta: {
          title: "保养计划",
          keepAlive: true
        }
      },
      {
        path: "maintenance-tasks",
        component: () => import("@/pages/equipment-maintenance/maintenance-tasks/index.vue"),
        name: "MaintenanceTasks",
        meta: {
          title: "保养任务",
          keepAlive: true
        }
      },
      {
        path: "maintenance-orders",
        component: () => import("@/pages/equipment-maintenance/maintenance-orders/index.vue"),
        name: "MaintenanceOrders",
        meta: {
          title: "保养工单",
          keepAlive: true
        }
      }
    ]
  }
  // {
  //   path: "/link",
  //   meta: {
  //     title: "文档链接",
  //     elIcon: "Link"
  //   },
  //   children: [
  //     {
  //       path: "https://juejin.cn/post/7445151895121543209",
  //       component: () => {},
  //       name: "Link1",
  //       meta: {
  //         title: "中文文档"
  //       }
  //     },
  //     {
  //       path: "https://juejin.cn/column/7207659644487139387",
  //       component: () => {},
  //       name: "Link2",
  //       meta: {
  //         title: "新手教程"
  //       }
  //     }
  //   ]
  // }
]

/**
 * @name 动态路由
 * @description 用来放置有权限 (Roles 属性) 的路由
 * @description 必须带有唯一的 Name 属性
 */
export const dynamicRoutes: RouteRecordRaw[] = [
  // {
  //   path: "/permission",
  //   component: Layouts,
  //   redirect: "/permission/page-level",
  //   name: "Permission",
  //   meta: {
  //     title: "权限演示",
  //     elIcon: "Lock",
  //     // 可以在根路由中设置角色
  //     roles: ["admin", "editor"],
  //     alwaysShow: true
  //   },
  //   children: [
  //     {
  //       path: "page-level",
  //       component: () => import("@/pages/demo/permission/page-level.vue"),
  //       name: "PermissionPageLevel",
  //       meta: {
  //         title: "页面级",
  //         // 或者在子路由中设置角色
  //         roles: ["admin"]
  //       }
  //     },
  //     {
  //       path: "button-level",
  //       component: () => import("@/pages/demo/permission/button-level.vue"),
  //       name: "PermissionButtonLevel",
  //       meta: {
  //         title: "按钮级",
  //         // 如果未设置角色，则表示：该页面不需要权限，但会继承根路由的角色
  //         roles: undefined
  //       }
  //     }
  //   ]
  // }
]

/** 路由实例 */
export const router = createRouter({
  history: routerConfig.history,
  routes: routerConfig.thirdLevelRouteCache ? flatMultiLevelRoutes(constantRoutes) : constantRoutes
})

/** 重置路由 */
export function resetRouter() {
  try {
    // 注意：所有动态路由路由必须带有 Name 属性，否则可能会不能完全重置干净
    router.getRoutes().forEach((route) => {
      const { name, meta } = route
      if (name && meta.roles?.length) {
        router.hasRoute(name) && router.removeRoute(name)
      }
    })
  } catch {
    // 强制刷新浏览器也行，只是交互体验不是很好
    location.reload()
  }
}

// 注册路由导航守卫
registerNavigationGuard(router)
