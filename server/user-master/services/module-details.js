module.exports = {
    igameAdmin: [

        {
            id: 'igameAdmin',
            title: 'igame Admin',
            type: 'group',
            icon: 'pages',
            children: [
                {
                    id: 'igameAdmin',
                    title: 'Promotions',
                    type: 'collapsable',
                    icon: 'lock',
                    badge: {
                        title: '10',
                        bg: '#525e8a',
                        fg: '#FFFFFF'
                    },
                    children: [
                        {
                            id: 'promotions',
                            title: 'Promotions',
                            type: 'item',
                            url: '/igameAdmin/promotions'
                        },


                    ]
                },
                {
                    id: 'user-detail',
                    title: 'User-Detail',
                    icon: 'details',
                    type: 'item',
                    url: '/igameAdmin/user-detail'
                },
                {
                    id: 'report',
                    title: 'Report',
                    type: 'collapsable',
                    icon: 'report',
                    badge: {
                        title: '2',
                        bg: '#525e8a',
                        fg: '#FFFFFF'
                    },
                    children: [
                        {
                            id: 'user-session-report',
                            title: 'User Session Report',
                            type: 'item',
                            url: '/igameAdmin/report/user-session-report'
                        },
                        {
                            id: 'bank-details-report',
                            title: 'Bank Details Report',
                            type: 'item',
                            url: '/igameAdmin/report/bank-details-report'
                        }
                    ]
                },


            ]
        },

    ],
    bannerPanel: [
        {
            id: 'banner',
            title: 'Banner Panel',
            type: 'group',
            icon: 'pages',
            children: [
                {
                    id: 'bannerPanel',
                    title: 'Banner Panel',
                    type: 'collapsable',
                    icon: 'lock',
                    badge: {
                        title: '10',
                        bg: '#525e8a',
                        fg: '#FFFFFF'
                    },
                    children: [
                        {
                            id: 'Create Banner',
                            title: 'Promotions',
                            type: 'item',
                            url: '/igameAdmin/promotions'
                        },

                        {
                            id: 'Delete Banner',
                            title: 'User-Detail',
                            type: 'item',
                            url: '/igameAdmin/user-detail'
                        },
                    ]
                },


            ]
        },],
    tourneyPanel: [
        {
            id: 'tourneyPanel',
            title: 'Tourney Panel',
            type: 'group',
            icon: 'pages',
            children: [
                {
                    id: 'tourneyPanel',
                    title: 'Tourney Panel',
                    type: 'collapsable',
                    icon: 'lock',
                    badge: {
                        title: '10',
                        bg: '#525e8a',
                        fg: '#FFFFFF'
                    },
                    children: [
                        {
                            id: 'Create Tourney',
                            title: 'Create-Tourney',
                            type: 'item',
                            url: '/igameAdmin/user-detail'
                        },

                        {
                            id: 'Delete Tourney',
                            title: 'Delete-Tourney',
                            type: 'item',
                            url: '/igameAdmin/promotions'
                        },
                    ]
                },


            ]
        },],
}

