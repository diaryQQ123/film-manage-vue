<template>
  <div>
    <el-input placeholder="请输入电影名" v-model="pages.name" style="width: 300px;margin-right: 10px;margin-bottom: 10px"/>
    <el-button type="primary" style="margin-bottom: 10px" @click="getlist">查询</el-button>
    <el-button @click="reset" style="margin-bottom: 10px">重置</el-button>
    <div class="card">
      <el-button @click="add">新增</el-button>
      <el-table :data="data.tableData" stripe>
        <el-table-column prop="name" label="名称" />
        <el-table-column prop="cover" label="封面">
          <template #default="scope">
            <el-image :src="scope.row.cover" style="width: 40px; height: 40px; border-radius: 5px" :preview-src-list="[scope.row.cover]" preview-teleported></el-image>
          </template>
        </el-table-column>
        <el-table-column prop="describe" label="描述" show-overflow-tooltip />
        <el-table-column prop="year" label="年份" />
        <el-table-column prop="director" label="导演" />
        <el-table-column prop="actors" label="演员" show-overflow-tooltip />
        <el-table-column prop="categoryName" label="分类" />
        <el-table-column prop="country" label="国家" />
        <el-table-column prop="language" label="语言" />
        <el-table-column prop="date" label="上映日期" />
        <el-table-column prop="duration" label="片长" />
        <el-table-column prop="imdb" label="IMDB" />
        <el-table-column label="操作" width="160"  v-if="data1.user.role==='ADMIN'" >
          <template #default="scope">
            <el-button type="primary" @click="handleEdit(scope.row)">编辑</el-button>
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
    <el-dialog v-model="centerDialogVisible" :title="isEdit?'编辑':'新增'" width="500" center @close="handClose">
      <el-form :model="filmForm" label-width="80px" :rules="rules"  ref="filmRef">
        <el-form-item label="电影名" prop="name">
          <el-input style="width: 300px" v-model="filmForm.name"/>
        </el-form-item>
        <el-form-item label="头像" prop="cover">
          <el-upload :action="uploadUrl" :show-file-list="false" :on-success="handleImgSuccess" class="avatar-uploader">
            <img v-if="filmForm.cover" :src="filmForm.cover" class="avatar" />
            <el-button v-else type="primary">上传图片</el-button>
          </el-upload>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="centerDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submit">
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

const data1 = reactive({
  user: JSON.parse(localStorage.getItem('system-user') || '{}')
})
const submit=()=>{
  nextTick(()=>{
    if(filmRef.value){
      filmRef.value.validate((valid,fields)=>{
        if(valid){
          centerDialogVisible.value=false;
          if(isEdit.value){
            console.log(filmForm)
            request.put("/film/update",filmForm).then(res=>{
              if(res!=null){
                ElMessage.success("修改成功");
                getlist();
              }
            })
          }else{
            request.post("/film/add",filmForm).then(res=>{
              if(res!=null){
                ElMessage.success("新增成功");
                getlist();
              }
            })
          }
        }else{
          ElMessage.error("请填写必要的表单项")
        }

      })
    }
  })
}
const handleImgSuccess = (res) => {
  filmForm.cover= res.data  // res.data就是文件上传返回的文件路径，获取到路径后赋值表单的属性
}
const reset=()=>{
  pages.name="";
  getlist();
}
const isEdit=ref(false)
const add=()=>{
  isEdit.value=false;
  centerDialogVisible.value=true;
}
const filmRef=ref();
const handClose=()=>{
  nextTick(()=>{
    if(filmRef.value){
      filmRef.value.resetFields();
    }
  })
}
const filmForm=reactive({
  name:"",
  cover:"",
})
const rules=reactive({
  name:[{required:true,message:"请输入电影名",trigger:"blur"}],
  cover:[{required:true,message:"请上传头像",trigger:"blur"}]

})
const centerDialogVisible=ref(false)
const handleSizeChange=(value)=>{
  pages.pageSize=value;
  getlist();
}
const handleCurrentChange=(value)=>{
  pages.pageNum=value;
  getlist();
}
const handleEdit=(row)=>{
    centerDialogVisible.value=true;
    nextTick(()=>{
      Object.assign(filmForm,row)
    })
  isEdit.value=true;
}
const del=async (id)=>{
  try{
    await request.delete(`/film/delete/${id}`);
    ElMessage.success("删除成功");
    await getlist();
  }catch (e) {
    console.log("error:"+e)
  }
}
const pages=reactive({
  name:"",
  pageNum:1,
  pageSize:5
})
const data=reactive({
  tableData:[],
  total:null,
})
const getlist=async ()=>{
  await request.get("/film/searchPage",{
    params:{
      pageNum:pages.pageNum,
      pageSize:pages.pageSize,
      name:pages.name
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
// 文件上传的接口地址
const uploadUrl = import.meta.env.VITE_BASE_URL + '/files/upload'

</script>

<style scoped>
.avatar-uploader .avatar {
  width: 178px;
  height: 178px;
  display: block;
}
</style>