package com.exambro.student.ui

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Button
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.exambro.student.data.LiveQuestion

@Composable
fun QuestionEssayScreen(
    question: LiveQuestion,
    onSaveDraft: (String) -> Unit,
) {
    Column(
        modifier = Modifier.fillMaxWidth().padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        Text(question.content, style = MaterialTheme.typography.titleMedium)
        Button(onClick = { onSaveDraft("Jawaban essay draft") }) {
            Text("Simpan Draft Essay")
        }
    }
}
