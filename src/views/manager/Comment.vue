<template>
  <div>
    <el-input placeholder="请输入评论关键字" v-model="pages.comment" style="width: 300px;margin-right: 10px;margin-bottom: 10px"/>
    <el-input placeholder="请输入电影名" v-model="pages.filmName" style="width: 300px;margin-right: 10px;margin-bottom: 10px"/>
    <el-button type="primary" style="margin-bottom: 10px" @click="getlist">查询</el-button>
    <el-button @click="reset" style="margin-bottom: 10px">重置</el-button>
    <div class="card">
      <el-table :data="data.tableData" stripe>
        <el-table-column prop="filmName" label="电影名称" />
        <el-table-column prop="score" label="评分">
          <template #default="scope">
            <el-rate disabled v-model="scope.row.score" allow-half />
          </template>
        </el-table-column>
        <el-table-column prop="comment" label="评论">
          <template #default="scope">
            <el-button @click="preview(scope.row.comment)">查看内容</el-button>
          </template>
        </el-table-column>
        <el-table-column prop="userName" label="用户名称" />
        <el-table-column prop="time" label="评论时间" />
        <el-table-column prop="type" label="类型">
          <template #default="scope">
            <el-tag type="primary" v-if="scope.row.type === '短评'">短评</el-tag>
            <el-tag type="success" v-if="scope.row.type === '长评'">长评</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100">
          <template #default="scope">
            <el-button type="danger" @click="del(scope.row.id)">删除</el-button>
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
          :total="data.total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
      />
    </div>
    <el-dialog v-model="centerDialogVisible" title="查看评论" width="800px" center @close="handClose"  >
      <div v-html="comment"></div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="centerDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="centerDialogVisible=false">
            确认
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import {nextTick, onMounted, reactive,ref} from "vue";
import request from "@/utils/request";
import {ElMessage} from "element-plus";

const centerDialogVisible=ref(false)

const comment=ref()
const preview=(commentData)=>{
  comment.value=commentData;
  centerDialogVisible.value=true;
}

const reset=()=>{
  pages.comment="";
  pages.filmName="";
  getlist();
}
const handClose=()=>{
  centerDialogVisible.value=false
}


const handleSizeChange=(value)=>{
  pages.pageSize=value;
  getlist();
}
const handleCurrentChange=(value)=>{
  pages.pageNum=value;
  getlist();
}

const del=async (id)=>{
  try{
    await request.delete(`/comment/delete/${id}`);
    ElMessage.success("删除成功");
    await getlist();
  }catch (e) {
    console.log("error:"+e)
  }
}
const pages=reactive({
  comment:"",
  filmName:"",
  pageNum:1,
  pageSize:5,
})
const data=reactive({
  tableData:[],
  total:null,
})
const dataData=reactive({
  user:JSON.parse(localStorage.getItem('system-user')||'{}')
})
const getlist=async ()=>{
  await request.get("/comment/searchPage",{
    params:{
      pageNum:pages.pageNum,
      pageSize:pages.pageSize,
      comment:pages.comment,
      filmName:pages.filmName,
      userId:dataData.user.role==='ADMIN'?null:dataData.user.id
    }
  }).then(res=>{
    if(res!=null){
      data.tableData=res.data.list;
      data.total=res.data.total;
    }
  })
}
onMounted(()=>{
  getlist();
})


</script>

<style scoped>
.avatar-uploader .avatar {
  width: 178px;
  height: 178px;
  display: block;
}
</style>