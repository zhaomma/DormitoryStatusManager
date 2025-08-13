// 宿舍楼数据模型
class DormitoryManager {
    constructor() {
        this.currentBuilding = '7';
        this.currentFloor = '2';
        this.roomStatus = {}; // 存储所有房间状态
        // 尝试从localStorage加载数据
        this.loadFromLocalStorage();
    }

    // 初始化房间状态
    initializeRoomStatus() {
        // 初始化7#楼
        for (let floor = 2; floor <= 15; floor++) {
            const floorStr = floor.toString().padStart(2, '0');
            this.getRoomNumbers('7', floor).forEach(room => {
                const roomId = `7#${floorStr}${room}`;
                this.roomStatus[roomId] = { status: 'available', remark: '' };
            });
        }

        // 初始化8#楼
        for (let floor = 2; floor <= 14; floor++) {
            const floorStr = floor.toString().padStart(2, '0');
            this.getRoomNumbers('8', floor).forEach(room => {
                const roomId = `8#${floorStr}${room}`;
                this.roomStatus[roomId] = { status: 'available', remark: '' };
            });
        }
    }

    // 从localStorage加载数据
    loadFromLocalStorage() {
        const savedData = localStorage.getItem('dormitoryData');
        if (savedData) {
            try {
                this.roomStatus = JSON.parse(savedData);
            } catch (e) {
                console.error('加载本地数据失败:', e);
                this.initializeRoomStatus();
            }
        } else {
            this.initializeRoomStatus();
        }
    }

    // 保存数据到localStorage
    saveToLocalStorage() {
        try {
            localStorage.setItem('dormitoryData', JSON.stringify(this.roomStatus));
        } catch (e) {
            console.error('保存数据到本地失败:', e);
        }
    }

    // 获取指定楼层的房间号列表
    getRoomNumbers(building, floor) {
        let northRooms, southRooms;

        if (building === '7') {
            northRooms = ['02', '06', '99', '00', '08', '10', '12', '16', '18', '20', '22', '26', '00'];
            southRooms = ['01', '03', '05', '07', '09', '11', '13', '15', '17', '19', '21', '23', '25'];
        } else { // 8#
            northRooms = ['02', '06', '99', '00', '08', '10', '12', '16', '18', '20', '22', '26', '28', '00'];
            southRooms = ['01', '03', '05', '07', '09', '11', '13', '15', '17', '19', '21', '23', '25', '27'];
        }

        return [...southRooms, ...northRooms];
    }

    // 获取指定楼层的南北排房间号
    getFloorRooms(building, floor) {
        let northRooms, southRooms;

        if (building === '7') {
            northRooms = ['02', '06', '99', '00', '08', '10', '12', '16', '18', '20', '22', '26', '00'];
            southRooms = ['01', '03', '05', '07', '09', '11', '13', '15', '17', '19', '21', '23', '25'];
        } else { // 8#
            northRooms = ['02', '06', '99', '00', '08', '10', '12', '16', '18', '20', '22', '26', '28', '00'];
            southRooms = ['01', '03', '05', '07', '09', '11', '13', '15', '17', '19', '21', '23', '25', '27'];
        }

        return { north: northRooms, south: southRooms };
    }

    // 更新房间状态
    updateRoomStatus(roomId, status, remark = '') {
        if (this.roomStatus[roomId]) {
            this.roomStatus[roomId].status = status;
            this.roomStatus[roomId].remark = remark;
            // 保存到localStorage
            this.saveToLocalStorage();
            return true;
        }
        return false;
    }

    // 导出数据
    exportData() {
        return JSON.stringify(this.roomStatus);
    }

    // 导入数据
    importData(data) {
        try {
            const parsedData = JSON.parse(data);
            // 合并导入的数据与现有数据，而不是完全替换
            Object.entries(parsedData).forEach(([roomId, roomInfo]) => {
                this.roomStatus[roomId] = roomInfo;
            });
            this.saveToLocalStorage(); // 导入数据后自动保存
            return true;
        } catch (e) {
            console.error('导入数据失败:', e);
            return false;
        }
    }

    // 导出到Excel
    exportToExcel() {
        // 这里我们将使用SheetJS库来导出Excel
        // 首先检查是否已加载SheetJS
        if (typeof XLSX === 'undefined') {
            alert('请先加载SheetJS库');
            return;
        }

        const wsData = [['房间号', '状态', '备注']];

        // 遍历所有房间状态
        Object.entries(this.roomStatus).forEach(([roomId, { status, remark }]) => {
            let statusText;
            switch (status) {
                    case 'available':
                        statusText = '备置';
                        break;
                    case 'occupied':
                        statusText = '租住';
                        break;
                    case 'maintenance':
                        statusText = '使用';
                        break;
                    case 'empty':
                        statusText = '客房';
                        break;
                    default:
                        statusText = status;
                }
            wsData.push([roomId, statusText, remark]);
        });

        const ws = XLSX.utils.aoa_to_sheet(wsData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, '房间状态');
        XLSX.writeFile(wb, '宿舍楼房间状态.xlsx');
    }
}

// 页面控制器
class DormitoryApp {
    constructor() {
        this.dormitoryManager = new DormitoryManager();
        this.initUI();
        this.renderFloorPlan();
        // 检查是否有选中的楼层需要应用
        this.checkSelectedFloor();
    }

    // 检查并应用localStorage中选中的楼层
    checkSelectedFloor() {
        // 检查是否有清除标记
        const selectedCleared = localStorage.getItem('selectedCleared');
        if (selectedCleared === 'true') {
            // 如果用户有意清除了选中状态，则不应用任何选中值
            localStorage.removeItem('selectedCleared'); // 清除标记
            return; // 直接返回
        }

        const selectedBuilding = localStorage.getItem('selectedBuilding');
        const selectedFloor = localStorage.getItem('selectedFloor');

        if (selectedBuilding && selectedFloor) {
            this.dormitoryManager.currentBuilding = selectedBuilding;
            this.dormitoryManager.currentFloor = selectedFloor;
            this.updateFloorSelect();
            this.renderFloorPlan();

            // 清除localStorage中的选中状态
            localStorage.removeItem('selectedBuilding');
            localStorage.removeItem('selectedFloor');
        }
    }

    // 初始化UI
    initUI() {
        // 绑定建筑物选择事件
        document.getElementById('building-7').addEventListener('click', () => {
            this.dormitoryManager.currentBuilding = '7';
            this.updateFloorSelect();
            this.renderFloorPlan();
        });

        document.getElementById('building-8').addEventListener('click', () => {
            this.dormitoryManager.currentBuilding = '8';
            this.updateFloorSelect();
            this.renderFloorPlan();
        });

        // 初始化楼层选择器
        this.updateFloorSelect();

        // 绑定楼层选择事件
        document.getElementById('floor-select').addEventListener('change', (e) => {
            this.dormitoryManager.currentFloor = e.target.value;
            this.renderFloorPlan();
        });

        // 绑定导出按钮事件
        document.getElementById('export-btn').addEventListener('click', () => {
            const data = this.dormitoryManager.exportData();
            const blob = new Blob([data], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = '宿舍楼数据.json';
            a.click();
            URL.revokeObjectURL(url);
        });

        // 绑定导入按钮事件
        document.getElementById('import-btn').addEventListener('click', () => {
            document.getElementById('import-file').click();
        });

        // 绑定文件选择事件
        document.getElementById('import-file').addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    const data = event.target.result;
                    if (this.dormitoryManager.importData(data)) {
                        alert('导入成功');
                        this.renderFloorPlan();
                    } else {
                        alert('导入失败，请检查文件格式');
                    }
                };
                reader.readAsText(file);
            }
        });

        // 绑定导出Excel按钮事件
        document.getElementById('export-excel-btn').addEventListener('click', () => {
            this.dormitoryManager.exportToExcel();
        });

        // 关闭模态框事件
        document.getElementById('close-modal').addEventListener('click', () => {
            document.getElementById('room-modal').style.display = 'none';
        });

        // 点击模态框外部关闭功能
        const modal = document.getElementById('room-modal');
        window.addEventListener('click', (event) => {
            // 检查点击目标是否是模态框背景
            if (event.target === modal) {
                modal.style.display = 'none';
            }
            // 或者检查点击目标是否位于模态框内但不是模态框内容
            else if (modal.contains(event.target) && !event.target.closest('.modal-content')) {
                modal.style.display = 'none';
            }
        });

        // 保存房间信息事件
        document.getElementById('save-room-btn').addEventListener('click', () => {
            const roomId = document.getElementById('room-id').value;
            const status = document.getElementById('room-status').value;
            const student = document.getElementById('remark').value;

            if (this.dormitoryManager.updateRoomStatus(roomId, status, student)) {
                alert('更新成功');
                document.getElementById('room-modal').style.display = 'none';
                this.renderFloorPlan();
            } else {
                alert('更新失败');
            }
        });
    }

    // 更新楼层选择器
    updateFloorSelect() {
        const floorSelect = document.getElementById('floor-select');
        floorSelect.innerHTML = '';

        let startFloor = 2;
        let endFloor = this.dormitoryManager.currentBuilding === '7' ? 15 : 14;

        for (let floor = startFloor; floor <= endFloor; floor++) {
            const option = document.createElement('option');
            option.value = floor;
            option.textContent = `第${floor.toString().padStart(2, '0')}层`;
            if (floor.toString() === this.dormitoryManager.currentFloor) {
                option.selected = true;
            }
            floorSelect.appendChild(option);
        }
    }

    // 渲染楼层平面图
    renderFloorPlan() {
        const floorPlan = document.getElementById('floor-plan');
        floorPlan.innerHTML = '';

        const { north, south } = this.dormitoryManager.getFloorRooms(
            this.dormitoryManager.currentBuilding,
            this.dormitoryManager.currentFloor
        );

        // 创建北排房间
        const northDiv = document.createElement('div');
        northDiv.className = 'room-section';
        northDiv.innerHTML = '<h3>北面</h3>';
        const northRow = document.createElement('div');
        northRow.className = 'room-row';

        north.forEach(room => {
            const roomDiv = this.createRoomElement(room, 'north');
            northRow.appendChild(roomDiv);
        });

        northDiv.appendChild(northRow);
        floorPlan.appendChild(northDiv);

        // 创建南排房间
        const southDiv = document.createElement('div');
        southDiv.className = 'room-section';
        southDiv.innerHTML = '<h3>南面</h3>';
        const southRow = document.createElement('div');
        southRow.className = 'room-row';

        south.forEach(room => {
            const roomDiv = this.createRoomElement(room, 'south');
            southRow.appendChild(roomDiv);
        });

        southDiv.appendChild(southRow);
        floorPlan.appendChild(southDiv);
    }

    // 创建房间元素
    createRoomElement(roomNumber, direction) {
        const floorStr = this.dormitoryManager.currentFloor.toString().padStart(2, '0');
        const roomId = `${this.dormitoryManager.currentBuilding}#${floorStr}${roomNumber}`;
        const roomDiv = document.createElement('div');
        roomDiv.className = 'room';

        // 处理特殊房间
        if (roomNumber === '99') {
            roomDiv.classList.add('room-elevator');
            roomDiv.textContent = '电梯';
            roomDiv.title = '电梯';
            return roomDiv;
        } else if (roomNumber === '00') {
            roomDiv.classList.add('room-stairs');
            roomDiv.textContent = '楼梯';
            roomDiv.title = '楼梯';
            return roomDiv;
        }

        // 普通房间
        const roomStatus = this.dormitoryManager.roomStatus[roomId];
        if (roomStatus) {
            switch (roomStatus.status) {
                case 'available':
                    roomDiv.classList.add('room-available');
                    break;
                case 'occupied':
                    roomDiv.classList.add('room-occupied');
                    break;
                case 'maintenance':
                    roomDiv.classList.add('room-maintenance');
                    break;
                case 'empty':
                    roomDiv.classList.add('room-empty');
                    break;
            }

            roomDiv.textContent = roomNumber;
            roomDiv.title = `${roomId}\n状态: ${this.getStatusText(roomStatus.status)}\n备注: ${roomStatus.remark || '无'}`;

            // 添加点击事件
            roomDiv.addEventListener('click', () => {
                this.openRoomModal(roomId, roomStatus.status, roomStatus.remark);
            });
        }

        return roomDiv;
    }

    // 获取状态文本
    getStatusText(status) {
        switch (status) {
            case 'available':
                return '备置';
            case 'occupied':
                return '租住';
            case 'maintenance':
                return '使用';
            case 'empty':
                return '客房';
            default:
                return status;
        }
    }

    // 打开房间编辑模态框
    openRoomModal(roomId, status, student) {
        document.getElementById('room-id').value = roomId;
        document.getElementById('room-status').value = status;
        document.getElementById('remark').value = student || '';
        document.getElementById('room-modal').style.display = 'flex';
    }
}

// 加载SheetJS库
function loadSheetJS() {
    return new Promise((resolve, reject) => {
        if (typeof XLSX !== 'undefined') {
            resolve();
            return;
        }

        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js';
        script.onload = resolve;
        script.onerror = reject;
        document.head.appendChild(script);
    });
}

// 初始化应用
document.addEventListener('DOMContentLoaded', async () => {
    try {
        await loadSheetJS();
        new DormitoryApp();
    } catch (error) {
        console.error('加载SheetJS失败:', error);
        alert('加载Excel导出功能失败，部分功能可能无法使用');
        new DormitoryApp();
    }
});