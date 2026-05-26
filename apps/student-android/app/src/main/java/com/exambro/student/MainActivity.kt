package com.exambro.student

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.material3.Text
import com.exambro.student.security.SecureExamController

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val secureExamController = SecureExamController()
        secureExamController.requiresFullscreen()
        setContent {
            Text("Student App")
        }
    }
}
