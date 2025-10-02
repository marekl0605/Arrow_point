import { Orientation } from 'dockview';
import type { Layout } from '~/types/layout';

export enum WIDGET_IDS {
  CHART = 'chart_widget',
  DOM = 'depth_of_market_widget',
  OEB = 'order_entry_book_widget',
  TS = 'time_and_sales_widget',
  GM = 'grid_module_widget',
}

export const defaultLayouts: Layout[] = [
  {
    id: 'default-a',
    title: 'Default A',
    dockviewLayout: {
      grid: {
        root: {
          type: 'branch',
          data: [
            {
              type: 'branch',
              data: [
                {
                  type: 'branch',
                  data: [
                    {
                      type: 'leaf',
                      data: {
                        views: ['chart_widget'],
                        activeView: 'chart_widget',
                        id: '3',
                        locked: true,
                      },
                      size: 1113,
                    },
                    {
                      type: 'branch',
                      data: [
                        {
                          type: 'leaf',
                          data: {
                            views: ['order_entry_book_widget'],
                            activeView: 'order_entry_book_widget',
                            id: '1',
                            locked: true,
                          },
                          size: 508,
                        },
                        {
                          type: 'leaf',
                          data: {
                            views: ['time_and_sales_widget'],
                            activeView: 'time_and_sales_widget',
                            id: '2',
                            locked: true,
                          },
                          size: 278,
                        },
                      ],
                      size: 338,
                    },
                  ],
                  size: 796,
                },
                {
                  type: 'leaf',
                  data: {
                    views: ['grid_module_widget'],
                    activeView: 'grid_module_widget',
                    id: '4',
                    locked: true,
                  },
                  size: 187,
                },
              ],
              size: 1461,
            },
            {
              type: 'leaf',
              data: {
                views: ['depth_of_market_widget'],
                activeView: 'depth_of_market_widget',
                id: '5',
                locked: true,
              },
              size: 401,
            },
          ],
          size: 993,
        },
        width: 1872,
        height: 993,
        orientation: Orientation.HORIZONTAL,
      },
      panels: {
        chart_widget: {
          id: 'chart_widget',
          contentComponent: 'chart',
          tabComponent: 'chart',
          params: {
            title: 'CHART',
          },
          title: 'chart_widget',
        },
        time_and_sales_widget: {
          id: 'time_and_sales_widget',
          contentComponent: 'ts',
          tabComponent: 'ts',
          params: {
            title: 'TIME AND SALES',
          },
          title: 'time_and_sales_widget',
        },
        grid_module_widget: {
          id: 'grid_module_widget',
          contentComponent: 'default',
          tabComponent: 'default',
          params: {
            title: 'MARKET GRID',
          },
          title: 'grid_module_widget',
        },
        depth_of_market_widget: {
          id: 'depth_of_market_widget',
          contentComponent: 'dom',
          tabComponent: 'dom',
          params: {
            title: 'DEPTH OF MARKET',
          },
          title: 'depth_of_market_widget',
          minimumWidth: 399,
        },
        order_entry_book_widget: {
          id: 'order_entry_book_widget',
          contentComponent: 'oeb',
          tabComponent: 'oeb',
          params: {
            title: 'ORDER ENTRY BOOK',
          },
          title: 'order_entry_book_widget',
          minimumHeight: 254,
          minimumWidth: 303,
        },
      },
      activeGroup: '1',
    },
  },
  {
    id: 'default-b',
    title: 'Default B',
    dockviewLayout: {
      grid: {
        root: {
          type: 'branch',
          data: [
            {
              type: 'branch',
              data: [
                {
                  type: 'branch',
                  data: [
                    {
                      type: 'leaf',
                      data: {
                        views: ['chart_widget'],
                        activeView: 'chart_widget',
                        id: '3',
                        locked: true,
                      },
                      size: 1113,
                    },
                    {
                      type: 'branch',
                      data: [
                        {
                          type: 'leaf',
                          data: {
                            views: ['order_entry_book_widget'],
                            activeView: 'order_entry_book_widget',
                            id: '1',
                            locked: true,
                          },
                          size: 508,
                        },
                        {
                          type: 'leaf',
                          data: {
                            views: ['time_and_sales_widget'],
                            activeView: 'time_and_sales_widget',
                            id: '2',
                            locked: true,
                          },
                          size: 278,
                        },
                      ],
                      size: 338,
                    },
                  ],
                  size: 796,
                },
                {
                  type: 'leaf',
                  data: {
                    views: ['grid_module_widget'],
                    activeView: 'grid_module_widget',
                    id: '4',
                    locked: true,
                  },
                  size: 187,
                },
              ],
              size: 1461,
            },
            {
              type: 'leaf',
              data: {
                views: ['depth_of_market_widget'],
                activeView: 'depth_of_market_widget',
                id: '5',
                locked: true,
              },
              size: 401,
            },
          ],
          size: 993,
        },
        width: 1872,
        height: 993,
        orientation: Orientation.HORIZONTAL,
      },
      panels: {
        chart_widget: {
          id: 'chart_widget',
          contentComponent: 'chart',
          tabComponent: 'chart',
          params: {
            title: 'CHART',
          },
          title: 'chart_widget',
        },
        time_and_sales_widget: {
          id: 'time_and_sales_widget',
          contentComponent: 'ts',
          tabComponent: 'ts',
          params: {
            title: 'TIME AND SALES',
          },
          title: 'time_and_sales_widget',
        },
        grid_module_widget: {
          id: 'grid_module_widget',
          contentComponent: 'default',
          tabComponent: 'default',
          params: {
            title: 'MARKET GRID',
          },
          title: 'grid_module_widget',
        },
        depth_of_market_widget: {
          id: 'depth_of_market_widget',
          contentComponent: 'dom',
          tabComponent: 'dom',
          params: {
            title: 'DEPTH OF MARKET',
          },
          title: 'depth_of_market_widget',
          minimumWidth: 399,
        },
        order_entry_book_widget: {
          id: 'order_entry_book_widget',
          contentComponent: 'oeb',
          tabComponent: 'oeb',
          params: {
            title: 'ORDER ENTRY BOOK',
          },
          title: 'order_entry_book_widget',
          minimumHeight: 254,
          minimumWidth: 303,
        },
      },
      activeGroup: '1',
    },
  },
];
