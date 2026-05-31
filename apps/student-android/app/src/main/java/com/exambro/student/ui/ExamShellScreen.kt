package com.exambro.student.ui

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Button
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

@Composable
fun ExamShellScreen(
    examTitle: String,
    sourceMode: String,
    onSimulateWarning: () -> Unit,
    onSimulateBackground: () -> Unit,
    onSubmit: () -> Unit,
) {
    Column(
        modifier = Modifier.fillMaxSize().padding(24.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Text(examTitle, style = MaterialTheme.typography.headlineSmall)
        Text("Exam source: $sourceMode")
        Button(onClick = onSimulateWarning) {
            Text("Simulasi Warning")
        }
        Button(onClick = onSimulateBackground) {
            Text("Simulasi App Backgrounded")
        }
        Button(onClick = onSubmit) {
            Text("Submit Ujian")
        }
    }
}
