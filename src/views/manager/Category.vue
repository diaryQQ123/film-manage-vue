<template>
  <div>
    <el-input placeholder="请输入分类查询" v-model="pages.name" style="width: 300px;margin-right: 10px;margin-bottom: 10px"/>
    <el-button type="primary" style="margin-bottom: 10px" @click="getlist">查询</el-button>
    <el-button @click="reset" style="margin-bottom: 10px">重置</el-button>
    <div class="card">
      <el-button type="primary" @click="add">新增</el-button>
      <el-table :data="tableData.list" style="width: 100%">
        <el-table-column prop="name" label="分类" width="180" />
        <el-table-column label="操作">
          <template v-slot="scope">
            <el-button type="primary" @click="editData(scope.row)">编辑</el-button>
            <el-button type="danger" @click="deleteData(scope.row)">删除</el-button>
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
    <el-dialog v-model="centerDialogVisible" :title="isEdit?'编辑':'新增'" width="500" center @close="handClose">
      <el-form :model="categoryForm" label-width="80px" :rules="rules"  ref="categoryRef">
        <el-form-item label="分类" prop="name">
          <el-input style="width: 300px" v-model="categoryForm.name"/>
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
const centerDialogVisible=ref(false)
const isEdit=ref(false)
const categoryRef=ref()
const handClose=()=>{
  nextTick(()=>{
    categoryRef.value.resetFields();
  })
}
const categoryForm=reactive({
  name:""
})
const rules=reactive({
  name:[{required:true,message:"分类名不能为空",trigger:"blur"}]
})
const submit=()=>{
  nextTick(()=>{
    if(categoryRef.value){
      categoryRef.value.validate((valid,fields)=>{
        if(valid){
          centerDialogVisible.value=false;
          if(isEdit.value){
            request.put("/category/update",categoryForm).then(res=>{
              if(res!=null){
                ElMessage.success("修改成功");
                getlist();
              }
            })
          }else{
            request.post("/category/add",categoryForm).then(res=>{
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

const editData=(row)=>{
  centerDialogVisible.value=true;
  nextTick(()=>{
    Object.assign(categoryForm,row)
  })
  isEdit.value=true
}
const deleteData=async (row)=>{
  try{
    await request.delete(`/category/delete/${row.id}`)
    ElMessage.success("删除成功");
    getlist();
  }catch (e) {
    console.log("error:"+e)
  }
}
const add=()=>{
  centerDialogVisible.value=true;
  isEdit.value=false;

}
const tableData=reactive({
  list:[],
  total:null
})
const pages=reactive({
  pageNum:1,
  pageSize:5,
  name:""
})
const getlist=()=>{
  request.get("/category/searchPage",{
    params:{
      pageNum:pages.pageNum,
      pageSize:pages.pageSize,
      name:pages.name,
    }
  }).then(res=>{
    if(res!=null){
      tableData.list=res.data.list;
      tableData.total=res.data.total;
    }
  })
}
onMounted(()=>{
  getlist();
})
const reset=()=>{
  pages.name="";
  getlist();
}
const handleSizeChange=(value)=>{
  pages.pageSize=value;
  getlist();
}
const handleCurrentChange=(value)=>{
  pages.pageNum=value;
  getlist();
}
</script>