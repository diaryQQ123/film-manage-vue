<template>
  <div>
    <el-input
      placeholder="请输入标题查询"
      v-model="pages.title"
      style="width: 300px; margin-right: 10px; margin-bottom: 10px"
    />
    <el-button type="primary" style="margin-bottom: 10px" @click="getlist"
      >查询</el-button
    >
    <el-button @click="reset" style="margin-bottom: 10px">重置</el-button>
    <div class="card">
      <el-button type="primary" @click="add">新增</el-button>
      <el-table :data="tableData.list" style="width: 100%">
        <el-table-column prop="title" label="标题" width="180" />
        <el-table-column prop="content" label="内容" width="180" />
        <el-table-column
          prop="createTime"
          label="创建时间"
          :formatter="formatDate"
        />
        <el-table-column label="操作">
          <template v-slot="scope">
            <el-button type="primary" @click="editData(scope.row)"
              >编辑</el-button
            >
            <el-button type="danger" @click="deleteData(scope.row)"
              >删除</el-button
            >
          </template>
        </el-table-column>
      </el-table>
    </div>
    <div class="card">
      <el-pagination
        v-model:current-page="pages.pageNum"
        v-model:page-size="pages.pageSize"
        :page-sizes="[1, 5, 10, 15]"
        layout="total, sizes, prev, pager, next, jumper"
        :total="tableData.total"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>
    <el-dialog
      v-model="centerDialogVisible"
      :title="isEdit ? '编辑' : '新增'"
      width="500"
      center
      @close="handClose"
    >
      <el-form
        :model="noticeForm"
        label-width="80px"
        :rules="rules"
        ref="noticeRef"
      >
        <el-form-item label="标题" prop="title">
          <el-input style="width: 300px" v-model="noticeForm.title" />
        </el-form-item>
        <el-form-item label="内容" prop="content">
          <el-input style="width: 300px" v-model="noticeForm.content" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="centerDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submit"> 确认 </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import request from "@/utils/request";
import { ref, reactive, onMounted, nextTick } from "vue";
import { ElMessage } from "element-plus";
import dayjs from "dayjs";
const noticeForm = reactive({
  title: "",
  content: "",
  id: null,
});
const handleSizeChange = (value) => {
  pages.pageSize = value;
  getlist();
};
const centerDialogVisible = ref(false);
const handleCurrentChange = (value) => {
  pages.pageNum = value;
  getlist();
};
const tableData = reactive({
  list: [],
  total: 0,
});
const pages = reactive({
  pageNum: 1,
  pageSize: 5,
  title: "",
});
onMounted(() => {
  getlist();
});
const isEdit = ref(false);
const add = () => {
  centerDialogVisible.value = true;
  isEdit.value = false;
};
const getlist = () => {
  request
    .get("/notice/searchPage", {
      params: {
        pageNum: pages.pageNum,
        pageSize: pages.pageSize,
        title: pages.title,
      },
    })
    .then((res) => {
      if (res != null) {
        tableData.list = res.data.list;
        tableData.total = res.data.total;
      }
    });
};
const deleteData = async (scope) => {
  try {
    await request.delete(`notice/delete/${scope.id}`);
    ElMessage.success("删除成功");
    getlist();
  } catch (e) {
    console.error("error:" + e);
  }
};
const editData = (row) => {
  centerDialogVisible.value = true;
  Object.assign(noticeForm, row);
  isEdit.value = true;
};
//时间的格式化
const formatDate = (row, column, cellValue) => {
  return dayjs(cellValue).format("YYYY-MM-DD");
};
const rules = reactive({
  title: [{ required: true, message: "标题不能为空", trigger: "blur" }],
  content: [{ required: true, message: "内容不能为空", trigger: "blur" }],
});
const noticeRef = ref();
const submit = () => {
  if (!noticeRef.value) return;
  
  noticeRef.value.validate((valid, fields) => {
    if (valid) {
      if (isEdit.value) {
        // 修改操作
        request.put("/notice/update", noticeForm).then((res) => {
          if (res) {
            ElMessage.success("修改成功");
            getlist();
            noticeForm.content="",
            noticeForm.title="",
            noticeForm.id=null
            resetForm();
            centerDialogVisible.value = false;
          }
        });
      } else {
        // 新增操作
        request.post("/notice/add", noticeForm).then((res) => {
          if (res) {
            ElMessage.success("新增成功");
            getlist();
            resetForm();
            centerDialogVisible.value = false;
          }
        });
      }
    } else {
      console.log('表单验证失败:', fields);
      return false;
    }
  });
};
const resetForm=()=>{
  noticeForm.id=null;
  noticeForm.title='';
  noticeForm.content='';
  isEdit.value=false;
  if(noticeRef.value){
    noticeRef.value.resetFields()
  }
}
const reset = () => {
  pages.title = "";
  getlist();
};
const handClose = () => {
  console.log("手动关闭")
  resetForm()
};
</script>

<style scoped></style>
