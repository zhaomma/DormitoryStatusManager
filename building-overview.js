// 宿舍楼数据模型 - 复用自app.js
class DormitoryManager {
    constructor() {
        this.currentBuilding = '7';
        this.roomStatus = {}; // 存储所有房间状态
        this.initializeRoomStatus();
    }

    // 初始化房间状态
    initializeRoomStatus() {
        // 初始化7#楼
        for (let floor = 2; floor <= 15; floor++) {
            const floorStr = floor.toString().padStart(2, '0');
            this.getRoomNumbers('7', floor).forEach(room => {
                const roomId = `7#${floorStr}${room}`;
                this.roomStatus[roomId] = { status: 'available', student: '' };
            });
        }

        // 初始化8#楼
        for (let floor = 2; floor <= 14; floor++) {
            const floorStr = floor.toString().padStart(2, '0');
            this.getRoomNumbers('8', floor).forEach(room => {
                const roomId = `8#${floorStr}${room}`;
                this.roomStatus[roomId] = { status: 'available', student: '' };
            });
        }
    }

    // 获取指定楼层的房间号列表 - 按数字顺序排列
    getRoomNumbers(building, floor) {
        // 直接生成有序的房间号
        let roomNumbers = [];
        let specialRooms = ['99', '00', '00'];

        if (building === '7') {
            // 7#楼房间号范围1-26，跳过以4结尾的房间
            for (let i = 1; i <= 26; i++) {
                if (i % 10 === 4) continue; // 跳过以4结尾的房间
                roomNumbers.push(i.toString().padStart(2, '0'));
            }
        } else { // 8#
            // 8#楼房间号范围1-28，跳过以4结尾的房间
            for (let i = 1; i <= 28; i++) {
                if (i % 10 === 4) continue; // 跳过以4结尾的房间
                roomNumbers.push(i.toString().padStart(2, '0'));
            }
        }

        console.log('生成的顺序房间号:', roomNumbers);

        // 添加特殊房间到末尾
        const result = [...roomNumbers, ...specialRooms];
        console.log('最终房间顺序:', result);
        return result;
    }

    // 此方法已被getRoomNumbers中的新实现替代
    sortRooms(rooms) {
        console.log('sortRooms方法被调用，但已被替代');
        // 简单实现以避免错误
        return rooms;
    }

    // 获取指定楼层的南北排房间号（已更新为使用排序后的房间号）
    getFloorRooms(building, floor) {
        // 获取所有排序后的房间号
        const allRooms = this.getRoomNumbers(building, floor);
        
        // 分离特殊房间
        const normalRooms = allRooms.filter(room => room !== '99' && room !== '00');
        const specialRooms = allRooms.filter(room => room === '99' || room === '00');
        
        // 南北排房间数量（基于建筑类型）
        const southCount = building === '7' ? 13 : 14;
        
        // 分配南北排房间（普通房间按比例分配，特殊房间放北排）
        return { 
            south: normalRooms.slice(0, southCount),
            north: [...normalRooms.slice(southCount), ...specialRooms]
        };
    }

    // 获取指定楼层的房间状态统计
    getFloorStatusStats(building, floor) {
        const stats = {
            available: 0,
            occupied: 0,
            maintenance: 0,
            empty: 0,
            total: 0
        };

        const floorStr = floor.toString().padStart(2, '0');
        const rooms = this.getRoomNumbers(building, floor);

        rooms.forEach(room => {
            // 跳过电梯和楼梯
            if (room === '99' || room === '00') {
                return;
            }

            const roomId = `${building}#${floorStr}${room}`;
            if (this.roomStatus[roomId]) {
                stats[this.roomStatus[roomId].status]++;
                stats.total++;
            }
        });

        return stats;
    }

    // 导入数据
    importData(data) {
        try {
            const parsedData = JSON.parse(data);
            this.roomStatus = parsedData;
            this.saveData(); // 导入数据后自动保存
            return true;
        } catch (e) {
            console.error('导入数据失败:', e);
            return false;
        }
    }

    // 保存数据到localStorage
    saveData() {
        try {
            localStorage.setItem('dormitoryData', JSON.stringify(this.roomStatus));
            console.log('数据已成功保存到localStorage');
            return true;
        } catch (e) {
            console.error('保存数据失败:', e);
            return false;
        }
    }
}

// 整栋楼概览控制器
class BuildingOverviewApp {
    constructor() {
        this.dormitoryManager = new DormitoryManager();
        this.initUI();
        this.renderBuildingOverview();
    }

    // 初始化UI
    initUI() {
        // 绑定建筑物选择事件
        document.getElementById('building-7').addEventListener('click', () => {
            this.dormitoryManager.currentBuilding = '7';
            this.renderBuildingOverview();
        });

        document.getElementById('building-8').addEventListener('click', () => {
            this.dormitoryManager.currentBuilding = '8';
            this.renderBuildingOverview();
        });

        // 绑定返回按钮事件
        document.getElementById('back-to-detail').addEventListener('click', () => {
            window.location.href = 'index.html';
        });

        // 尝试从localStorage加载数据
        const savedData = localStorage.getItem('dormitoryData');
        if (savedData) {
            this.dormitoryManager.importData(savedData);
        }
    }

    // 渲染整栋楼概览
    renderBuildingOverview() {
        const buildingOverview = document.getElementById('building-overview');
        buildingOverview.innerHTML = '';

        const building = this.dormitoryManager.currentBuilding;
        const startFloor = 2;
        const endFloor = building === '7' ? 15 : 14;

        // 计算整栋楼统计
        const buildingStats = this.getBuildingStatusStats(building, startFloor, endFloor);
        this.renderBuildingStats(buildingStats);

        // 从高楼层到低楼层渲染
        for (let floor = endFloor; floor >= startFloor; floor--) {
            const floorStats = this.dormitoryManager.getFloorStatusStats(building, floor);
            const floorElement = this.createFloorElement(building, floor, floorStats);
            buildingOverview.appendChild(floorElement);
        }
    }

    // 获取整栋楼的状态统计
    getBuildingStatusStats(building, startFloor, endFloor) {
        const stats = {
            available: 0,
            occupied: 0,
            maintenance: 0,
            empty: 0,
            total: 0
        };

        for (let floor = startFloor; floor <= endFloor; floor++) {
            const floorStats = this.dormitoryManager.getFloorStatusStats(building, floor);
            stats.available += floorStats.available;
            stats.occupied += floorStats.occupied;
            stats.maintenance += floorStats.maintenance;
            stats.empty += floorStats.empty;
            stats.total += floorStats.total;
        }

        return stats;
    }

    // 渲染整栋楼统计
    renderBuildingStats(stats) {
        const statsContainer = document.getElementById('building-stats-details');
        statsContainer.innerHTML = '';

        const statusTypes = [
            { type: 'available', name: '备置', class: 'room-available' },
            { type: 'occupied', name: '租住', class: 'room-occupied' },
            { type: 'maintenance', name: '使用', class: 'room-maintenance' },
            { type: 'empty', name: '客房', class: 'room-empty' },
            { type: 'total', name: '总计', class: 'total' }
        ];

        statusTypes.forEach(item => {
            const statItem = document.createElement('div');
            statItem.className = 'stat-item';
            statItem.innerHTML = `<div class="legend-color ${item.class}"></div><span>${item.name}: ${stats[item.type]}</span>`;
            statsContainer.appendChild(statItem);
        });
    }

    // 创建楼层概览元素
    createFloorElement(building, floor, stats) {
        const floorDiv = document.createElement('div');
        floorDiv.className = 'floor-overview';

        const floorStr = floor.toString().padStart(2, '0');
        // 获取所有房间号并排序
        const allRooms = this.dormitoryManager.getRoomNumbers(building, floor);
        console.log(`楼层 ${floor} 排序后的房间号:`, allRooms);

        // 生成房间格子HTML
            let roomCellsHtml = '';
            let validRoomCount = 0;
            allRooms.forEach(room => {
                // 跳过电梯和楼梯
                if (room === '99' || room === '00') {
                    return;
                }
                validRoomCount++;
                console.log(`渲染房间: ${building}#${floorStr}${room}`);

                const roomId = `${building}#${floorStr}${room}`;
                const roomStatus = this.dormitoryManager.roomStatus[roomId] || { status: 'available' };
                const statusClass = `room-${roomStatus.status}`;

                // 显示简化房号（如01、02）
                roomCellsHtml += `<div class="room-cell ${statusClass}" title="${roomId}">${room}</div>`;
            });

        // 格式化楼层标题为 07#15F 形式
        const formattedBuilding = building.padStart(2, '0');
        const formattedFloor = floor.toString().padStart(2, '0');
        const floorTitle = `${formattedBuilding}#${formattedFloor}F`;

        floorDiv.innerHTML = `
            <div class="floor-header">${floorTitle}</div>
            <div class="floor-grid" style="grid-template-columns: repeat(${validRoomCount}, 30px);">
                ${roomCellsHtml}
            </div>
            <button class="btn view-details-btn" data-building="${building}" data-floor="${floor}">查看详情</button>
        `;

        // 绑定查看详情按钮事件
        const viewDetailsBtn = floorDiv.querySelector('.view-details-btn');
        viewDetailsBtn.addEventListener('click', (e) => {
            const building = e.currentTarget.dataset.building;
            const floor = e.currentTarget.dataset.floor;

            // 保存当前选中的建筑物和楼层到localStorage
            localStorage.setItem('selectedBuilding', building);
            localStorage.setItem('selectedFloor', floor);

            // 跳转到详情页
            window.location.href = 'index.html';
        });

        return floorDiv;
    }
}

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
    new BuildingOverviewApp();
});